/**
 * Converts a SQL run_date integer (YYYYMMDD) to a readable string "YYYY-MM-DD".
 * @param {number} runDate
 * @returns {string}
 */
function formatRunDate(runDate) {
    const d = String(runDate);
    return `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}`;
}

/**
 * Converts a SQL run_time integer (HHMMSS, left-padded) to a readable string "HH:MM:SS".
 * @param {number} runTime
 * @returns {string}
 */
function formatRunTime(runTime) {
    const t = String(runTime).padStart(6, '0');
    return `${t.slice(0, 2)}:${t.slice(2, 4)}:${t.slice(4, 6)}`;
}

module.exports = { formatRunDate, formatRunTime };
