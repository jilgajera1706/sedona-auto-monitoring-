const sql = require('mssql');
const { mssqlSedona: config } = require('../../config');

const pool = new sql.ConnectionPool(config);
const poolConnect = pool.connect();

pool.on('error', (err) => {
    console.error('Sedona Pool Error:', err);
});

async function getRequest() {
    await poolConnect;
    return pool.request();
}

module.exports = { pool, getRequest };
