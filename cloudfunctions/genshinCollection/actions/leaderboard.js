const { collection } = require('../shared/utils');
const catalog = require('../catalog.json');
const cards = new Map(catalog.map(card => [card.id, card.rarity]));

const defaultName = openid => `微信用户 ${String(openid || '').slice(-6)}`;

function summarize(user, index, callerId) {
  const counts = { rainbow: user.wildcardCount, gold: 0, purple: 0 };
  user.ids.forEach(id => { counts[cards.get(id)]++; });
  return { rank: index + 1, isSelf: user._id === callerId, name: user.displayName || defaultName(user._openid), ...counts,
    percentage: (100 * user.total / (catalog.length + 1)).toFixed(1) };
}

async function requireAdmin({ db, id }) {
  const { data: [caller] } = await db.collection(collection).where({ _id: id })
    .field({ isAdmin: true, displayName: true }).limit(1).get();
  if (caller?.isAdmin !== true) throw new Error('无权访问排行榜');
  return caller;
}

exports.saveName = async (user, input) => {
  await requireAdmin(user);
  if (typeof input !== 'string') throw new Error('名字无效');
  const name = input.trim();
  if (Array.from(name).length > 10) throw new Error('名字不能超过10个字符');
  await user.db.collection(collection).doc(user.id).update({ data: { displayName: name } });
  return { name, rowName: name || defaultName(user.openid) };
};

exports.getLeaderboard = async user => {
  const caller = await requireAdmin(user);
  const { db, id } = user;
  const $ = db.command.aggregate;
  const { list } = await db.collection(collection).aggregate()
    .project({
      _id: 1, _openid: 1, displayName: 1,
      ids: $.setIntersection([$.ifNull(['$ownedIds', []]), [...cards.keys()]]),
      wildcardCount: $.cond({ if: $.gt([$.ifNull(['$wildcards', 0]), 0]), then: 1, else: 0 }),
    })
    .addFields({ total: $.add([$.size('$ids'), '$wildcardCount']) })
    .sort({ total: -1, _id: 1 })
    .limit(10)
    .end();
  return { leaders: list.map((user, i) => summarize(user, i, id)), displayName: caller.displayName || '' };
};
