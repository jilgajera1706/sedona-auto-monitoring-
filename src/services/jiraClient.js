const axios = require('axios');

module.exports = function makeJiraClient({ baseUrl, email, apiToken, projectKey, taskIssueTypeId, parentEpicKey, assigneeId, requestTimeout }) {
    const auth = Buffer.from(`${email}:${apiToken}`).toString('base64');

    const client = axios.create({
        baseURL: `${baseUrl}/rest/api/3`,
        headers: {
            Authorization: `Basic ${auth}`,
            'Content-Type': 'application/json',
        },
        timeout: requestTimeout,
    });

    function buildAdfContent(descriptionLines, errors) {
        const content = descriptionLines.map(line => ({
            type: 'paragraph',
            content: [{ type: 'text', text: line }],
        }));

        if (errors.length > 0) {
            content.push({ type: 'paragraph', content: [{ type: 'text', text: 'Error Details:' }] });
            content.push({
                type: 'bulletList',
                content: errors.map(err => ({
                    type: 'listItem',
                    content: [{ type: 'paragraph', content: [{ type: 'text', text: err }] }],
                })),
            });
        }

        return { type: 'doc', version: 1, content };
    }

    async function createTicket({ summary, priority, descriptionLines, errors }) {
        const response = await client.post('/issue?notifyUsers=true', {
            fields: {
                project: { key: projectKey },
                issuetype: { id: taskIssueTypeId },
                parent: { key: parentEpicKey },
                assignee: { id: assigneeId },
                summary,
                priority: { name: priority },
                description: buildAdfContent(descriptionLines, errors),
            },
        });

        return response.data.key;
    }

    async function updateTicket(ticketKey, { summary, priority, descriptionLines, errors }) {
        await client.put(`/issue/${ticketKey}?notifyUsers=true`, {
            fields: {
                summary,
                priority: { name: priority },
                description: buildAdfContent(descriptionLines, errors),
            },
        });
    }

    return { createTicket, updateTicket };
};
