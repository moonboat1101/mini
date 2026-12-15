const { date, DAY, start, read, doc, pickId, userScope } = require('../shared/core');
const { summary, tiers } = require('../shared/growth');
const { seal, adScope } = require('../shared/tokens');
const ensureMatch = require('../services/ensureMatch');

function fighter({ id, name, type, battleLevel, avatarKey, battleTags }) {
  return { id, name, type, battleLevel, avatarKey, battleTags: (battleTags || []).map(t => t.name) };
}
function arena(m) {
  return m && { left: fighter(m.left), right: fighter(m.right), winnerId: m.winnerId };
}
async function pick(db, day, id) {
  const p = await read(doc(db, 'picks', pickId(day, id)));
  return p && { choiceId: p.choiceId, stake: p.stake, delta: p.delta };
}
module.exports = async ({ db, id, env }) => {
  const day = date(), midnight = start(day) + DAY;
  const yesterday = date(start(day) - DAY);
  const [match, personal] = await Promise.all([
    ensureMatch(db, day), db.runTransaction(async tx => {
      const today = await pick(tx, day, id);
      const record = await pick(tx, yesterday, id);
      const previous = record && await read(doc(tx, 'matches', yesterday));
      const report = previous && { ...record, day: yesterday, match: arena(previous) };
      const growth = await summary(tx, id, day);
      return { growth, today, report };
    }),
  ]);
  const { growth, today, report } = personal;
  const ticket = !growth.adClaimed && process.env.CRICKET_SECRET?.length >= 32
    ? seal(adScope(id), day) : null;
  return { day, midnight, cutoff: midnight - 600000, isAdmin: growth.isAdmin, scope: userScope({ env, id }),
    growth, tiers, ticket, match: arena(match), today, report };
};
