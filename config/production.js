module.exports = {
    mssql: {
        user: 'svcrosqlrw',
        password: process.env.DATABASE_PASSWORD,
        server: '192.168.9.195',
        database: 'CBGDM',
        connectionTimeout: 600000,
        requestTimeout: 600000,
        options: {
            encrypt: false,
            trustServerCertificate: true,
        },
    },
    mssqlSedona: {
        user: 'ROADVSEDONA-RW',
        password: process.env.DATABASE_PASSWORD_SEDONA,
        server: '10.1.24.196',
        database: 'AdvSedona',
        connectionTimeout: 600000,
        requestTimeout: 600000,
        options: {
            encrypt: false,
            trustServerCertificate: true,
        },
    },
    jiraConfig: {
        baseUrl: 'https://cookandboardman.atlassian.net',
        email: 'jil.gajera@rapidops.com',
        apiToken: process.env.JIRA_API_TOKEN,
        projectKey:'RDT',
        issueTypeId: '10018',   
        taskIssueTypeId: '10016', 
        parentEpicKey: 'RDT-1405',
        assigneeId: '638859568fd2d2d5f130edf6',
        environmentCustomFieldId: 'environment',
        requestTimeout: 30000
    }
}
