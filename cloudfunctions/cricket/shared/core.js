const crypto = require('crypto');
const DAY = 86400000;
const date = (...args) => {
  const ms = args.length ? args[0] : Date.now();
  return Number.isSafeInteger(ms) ? new Date(ms + 8 * 3600000).toISOString().slice(0, 10) : null;
};
const start = day => Date.parse(day + 'T00:00:00+08:00');
const hash = value => crypto.createHash('sha256').update(value).digest('hex');
const pickId = (day, id) => hash(day + ':' + id);
const doc = (db, table, id) => db.collection('cricket_' + table).doc(id);

class RuleError extends Error {}
function check(ok, message) {
  if (!ok) throw new RuleError(message);
}
async function read(ref) {
  try {
    return (await ref.get()).data || null;
  } catch (e) {
    if (/document.*(not exist|not found)|文档不存在/i.test(e.errMsg || e.message)) return null;
    throw e;
  }
}

function userScope({ env, id }) {
  return hash('cricket-profile-v3:' + env + ':' + id);
}

function profileName(id, displayName) {
  return displayName || `微信用户 ${id.slice(-6)}`;
}

function limit(n) {
  return Number.isSafeInteger(n) && n > 0 ? Math.min(n, 20) : 20;
}
module.exports = { DAY, date, start, hash, pickId, doc, check, RuleError, read, userScope, profileName, limit };
