const { alertSuppressionSedona } = require('../dataAccess');
const { formatRunDate, formatRunTime } = require('../utility');

const makeCreateSedonaJiraTicketUseCase = ({ mssqlDb, jiraClient }) => async (record) => {
    const summary = `[Sedona] Job Failed: ${record.job_name} - ${record.step_name}`;

    const descriptionLines = [
        `Job Name: ${record.job_name}`,
        `Step: ${record.step_name} (ID: ${record.step_id})`,
        `Status: ${record.job_status}`,
        `Run Date: ${formatRunDate(record.run_date)}}`,
        `Run Time: ${formatRunTime(record.run_time)}}`,
        `Run Duration: ${record.run_duration}s`,
    ];

    console.log({summary, descriptionLines})

    const errors = record.detailed_errors
        ? record.detailed_errors.split(' | ').map((e) => e.trim()).filter(Boolean)
        : [];

    console.log({errors})

    const ticketKey = await jiraClient.createTicket({ summary, priority: 'High', descriptionLines, errors });

    await alertSuppressionSedona.markTicketCreated({ mssqlDb, id: record.id, ticketKey });
    return ticketKey;
};

module.exports = makeCreateSedonaJiraTicketUseCase;
