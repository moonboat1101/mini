const { randomInt } = require('crypto');
const { DAY, date, start, doc, read } = require('../shared/core');
const { tags, probability } = require('./battleTags');
const catalog = require('../catalog.json');

function create(day) {
  const pool = [...new Map(catalog.map(item => [item.id, item])).values()];
  if (pool.length < 2) return null;
  const draw = () => ({ ...pool.splice(randomInt(pool.length), 1)[0], battleLevel: randomInt(80, 91) });
  const left = draw(), right = draw();
  const diff = left.battleLevel - right.battleLevel;
  left.battleTags = tags(diff);
  right.battleTags = tags(-diff);
  const opensAt = start(day), drawAt = opensAt + DAY;
  return { left, right, opensAt, closesAt: drawAt - 600000, drawAt, leftWinPct: probability(left, right),
    payoutMultiplier: 2, status: 'OPEN', winnerId: null, createdAt: Date.now(), drawnAt: null, settledAt: null };
}

module.exports = async function ensureMatch(db, day) {
  const ref = doc(db, 'matches', day);
  const saved = await read(ref);
  if (saved) return saved;
  try {
    return await db.runTransaction(async tx => {
      const target = doc(tx, 'matches', day);
      const match = await read(target);
      if (match || day !== date()) return match;
      const data = create(day);
      if (data) await target.set({ data });
      return data;
    });
  } catch (e) {
    const existing = await read(ref);
    if (!existing) throw e;
    return existing;
  }
};
