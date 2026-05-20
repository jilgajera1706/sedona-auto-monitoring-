const { sedona: sedonaDb, mssql: mssqlDb } = require('../src/db');
const { sedonaJobHistory, alertSuppressionSedona } = require('../src/dataAccess');
const { createSedonaJiraTicket } = require('../src/usecases');

async function main() {
    try {
        console.log('[1/3] Fetching new failed jobs from Sedona...');
        const failedSteps = await sedonaJobHistory.getNewFailedSteps({ sedonaDb });
        console.log(`      Found ${failedSteps.length} new failed step(s)`);

        if (failedSteps.length === 0) {
            console.log('\nNo new failures - nothing to do.');
            return;
        }

        console.log('[2/3] Inserting failed steps into AlertSuppressionSedona...');
        let insertedCount = 0;

        const allInstanceIds = failedSteps.map((s) => s.instance_id);
        const existingIds = await alertSuppressionSedona.getExistingInstanceIds({ mssqlDb, instanceIds: allInstanceIds });
        const newSteps = failedSteps.filter((s) => !existingIds.has(s.instance_id));

        console.log(`      ${existingIds.size} already exist, ${newSteps.length} new to insert`);

        for (const step of newSteps) {
            try {
                const id = await alertSuppressionSedona.insertAlert({ mssqlDb, step });
                console.log(`      Inserted id=${id} for "${step.job_name} - ${step.step_name}"`);
                insertedCount++;
            } catch (err) {
                console.error(`      Failed to insert "${step.job_name}":`, err.message);
            }
        }

        console.log(`      Inserted: ${insertedCount} record(s)`);

        console.log('[3/3] Creating Jira tickets for pending alerts...');
        const pendingAlerts = await alertSuppressionSedona.getPendingAlerts({ mssqlDb });
        console.log(`      Found ${pendingAlerts.length} pending alert(s)`);
        console.log({pendingAlerts})

        let ticketCount = 0;

        for (const record of pendingAlerts) {
            try {
                const ticketKey = await createSedonaJiraTicket(record);
                console.log(`      Created ${ticketKey} for "${record.job_name} - ${record.step_name}"`);
                ticketCount++;
            } catch (err) {
                console.error(`Failed to create ticket for "${record.job_name} - ${record.step_name}":`, err.message);
            }
        }

        console.log(`\nDone. Jira tickets created: ${ticketCount}`);
    } catch (err) {
        console.error('Script failed:', err);
        process.exit(1);
    } finally {
        await Promise.allSettled([sedonaDb.pool.close(), mssqlDb.pool.close()]);
    }
}

main();
