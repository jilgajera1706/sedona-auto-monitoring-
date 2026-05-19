const sql = require('mssql');

async function getExistingInstanceIds({ mssqlDb, instanceIds }) {
    if (instanceIds.length === 0) return new Set();
    const request = await mssqlDb.getRequest();
    instanceIds.forEach((id, i) => request.input(`id${i}`, sql.Int, id));
    const params = instanceIds.map((_, i) => `@id${i}`).join(', ');
    const result = await request.query(
        `SELECT instance_id FROM [dbo].[AlertSuppressionSedona] WHERE instance_id IN (${params})`
    );
    return new Set(result.recordset.map((r) => r.instance_id));
}

async function insertAlert({ mssqlDb, step }) {
    const request = await mssqlDb.getRequest();

    request.input('job_id',          sql.UniqueIdentifier,  step.job_id);
    request.input('job_name',        sql.NVarChar(255),     step.job_name);
    request.input('step_id',         sql.Int,               step.step_id);
    request.input('step_name',       sql.NVarChar(255),     step.step_name);
    request.input('instance_id',     sql.Int,               step.instance_id);
    request.input('job_status',      sql.NVarChar(50),      step.job_status);
    request.input('run_date',        sql.Int,               step.run_date);
    request.input('run_time',        sql.Int,               step.run_time);
    request.input('run_duration',    sql.Int,               step.run_duration);
    request.input('detailed_errors', sql.NVarChar(sql.MAX), step.detailed_errors || null);

    const result = await request.query(`
        INSERT INTO [dbo].[AlertSuppressionSedona]
            (job_id, job_name, step_id, step_name, instance_id, job_status,
             run_date, run_time, run_duration, detailed_errors)
        OUTPUT INSERTED.id
        SELECT
            @job_id, @job_name, @step_id, @step_name, @instance_id, @job_status,
            @run_date, @run_time, @run_duration, @detailed_errors
        WHERE NOT EXISTS (
            SELECT 1 FROM [dbo].[AlertSuppressionSedona] WHERE instance_id = @instance_id
        )
    `);

    return result.recordset.length > 0 ? result.recordset[0].id : null;
}

async function getPendingAlerts({ mssqlDb }) {
    const request = await mssqlDb.getRequest();
    const result = await request.query(`
        SELECT *
        FROM [dbo].[AlertSuppressionSedona]
        WHERE jira_ticket_created = 0
        ORDER BY id ASC
    `);
    return result.recordset;
}

async function markTicketCreated({ mssqlDb, id, ticketKey }) {
    const request = await mssqlDb.getRequest();
    request.input('id',        sql.BigInt,       id);
    request.input('ticketKey', sql.NVarChar(100), ticketKey);
    await request.query(`
        UPDATE [dbo].[AlertSuppressionSedona]
        SET
            jira_ticket_created    = 1,
            jira_ticket_key        = @ticketKey,
            jira_ticket_created_at = GETDATE(),
            updated_at             = GETDATE()
        WHERE id = @id
    `);
}

module.exports = { getExistingInstanceIds, insertAlert, getPendingAlerts, markTicketCreated };
