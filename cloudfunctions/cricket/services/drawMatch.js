const { randomInt } = require('crypto');
const { doc, read, check } = require('../shared/core');
module.exports = (db, day) => db.runTransaction(async tx => {
  const ref = doc(tx, 'matches', day);
  const m = await read(ref);
  if (m.status !== 'OPEN') return m.status === 'DRAWN';
  const drawnAt = Date.now();
  if (drawnAt < m.drawAt) return false;
  check(Number.isFinite(m.leftWinPct) && m.leftWinPct >= 35 && m.leftWinPct <= 65, '场次数据异常');
  const winnerId = randomInt(1000) < m.leftWinPct * 10 ? m.left.id : m.right.id;
  await ref.update({ data: { winnerId, drawnAt, status: 'DRAWN' } });
  return true;
});
