async function getNewFailedSteps({ sedonaDb }) {
    const request = await sedonaDb.getRequest();
    const result = await request.query(`
        WITH FailedSteps AS (
            SELECT
                h.instance_id,
                h.job_id,
                h.step_id,
                h.step_name,
                h.run_date,
                h.run_time,
                (
                    (h.run_duration / 10000) * 3600 +
                    ((h.run_duration % 10000) / 100) * 60 +
                    (h.run_duration % 100)
                ) AS run_duration_seconds,
                h.message,
                TRY_CAST(
                    CASE
                        WHEN CHARINDEX('Execution ID:', h.message) > 0
                            AND CHARINDEX(',', h.message, CHARINDEX('Execution ID:', h.message)) > CHARINDEX('Execution ID:', h.message)
                        THEN SUBSTRING(
                            h.message,
                            CHARINDEX('Execution ID:', h.message) + 13,
                            CHARINDEX(',', h.message, CHARINDEX('Execution ID:', h.message))
                                - (CHARINDEX('Execution ID:', h.message) + 13)
                        )
                        ELSE NULL
                    END AS INT
                ) AS ExecutionID
            FROM msdb.dbo.sysjobhistory h
            WHERE h.step_id <> 0 AND h.run_status = 0
        )
        SELECT
            j.name AS job_name,
            fs.step_id,
            fs.job_id,
            fs.step_name,
            fs.instance_id,
            'Failed' AS job_status,
            fs.run_date,
            fs.run_time,
            fs.run_duration_seconds AS run_duration,
            STUFF((
                SELECT ' | ' + em_opmsg.[message]
                FROM [ssisdb].[internal].[operation_messages] em_opmsg
                INNER JOIN [ssisdb].[internal].[event_messages] em_eventmsg
                    ON em_opmsg.[operation_message_id] = em_eventmsg.[event_message_id]
                WHERE em_opmsg.[operation_id] = fs.ExecutionID
                    AND em_eventmsg.[event_name] = 'OnError'
                    AND fs.ExecutionID IS NOT NULL
                FOR XML PATH(''), TYPE
            ).value('.', 'NVARCHAR(MAX)'), 1, 3, '') AS detailed_errors
        FROM FailedSteps fs
        INNER JOIN msdb.dbo.sysjobs j ON fs.job_id = j.job_id
        WHERE
            EXISTS (
                SELECT 1
                FROM msdb.dbo.sysjobschedules js
                INNER JOIN msdb.dbo.sysschedules s ON js.schedule_id = s.schedule_id
                WHERE js.job_id = fs.job_id AND s.enabled = 1 AND s.freq_type IN (4, 8)
            )
            AND j.name NOT LIKE '%backup%'
        ORDER BY fs.instance_id DESC
    `);
    return result.recordset;
}

module.exports = { getNewFailedSteps };
