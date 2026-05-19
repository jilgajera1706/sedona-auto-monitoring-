const { mssql: mssqlDb } = require('../db');
const { jiraConfig } = require('../../config');
const makeJiraClient = require('../services/jiraClient');

const jiraClient = makeJiraClient(jiraConfig);

const makeCreateSedonaJiraTicketUseCase = require('./createSedonaJiraTicket');
const createSedonaJiraTicket = makeCreateSedonaJiraTicketUseCase({ mssqlDb, jiraClient });

module.exports = { createSedonaJiraTicket };

