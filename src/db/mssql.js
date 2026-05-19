const sql = require('mssql');
const { mssql: config } = require('../../config');

const pool = new sql.ConnectionPool(config);
const poolConnect = pool.connect();

pool.on('error', (err) => {
    console.error('MSSQL Pool Error:', err);
});

async function getRequest() {
    await poolConnect;
    return pool.request();
}

module.exports = { pool, getRequest };
