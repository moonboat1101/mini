const cloud = require('wx-server-sdk');
const crypto = require('crypto');
const catalog = require('./catalog.json');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();
const collection = 'shizhi_users';
const cards = new Map(catalog.map(card => [card.id, card.rarity]));

const defaultName = openid => `微信用户 ${String(openid || '').slice(-6)}`;

function summarize(user, index, callerId) {
  const counts = { rainbow: user.wildcardCount, gold: 0, purple: 0 };
  user.ids.forEach(id => { counts[cards.get(id)]++; });
  return { rank: index + 1, isSelf: user._id === callerId, name: user.displayName || defaultName(user._openid), ...counts,
    percentage: (100 * user.total / (catalog.length + 1)).toFixed(1) };
}
exports.main = async event => {
  const { OPENID } = cloud.getWXContext();
  if (!OPENID) throw new Error('无法获取用户身份');
  const id = crypto.createHash('sha256').update(OPENID).digest('hex');
  const { data: [caller] } = await db.collection(collection).where({ _id: id })
    .field({ isAdmin: true, displayName: true }).limit(1).get();
  if (caller?.isAdmin !== true) throw new Error('无权访问排行榜');
  if (event.action === 'saveName') {
    if (typeof event.name !== 'string') throw new Error('名字无效');
    const name = event.name.trim();
    if (Array.from(name).length > 10) throw new Error('名字不能超过10个字符');
    await db.collection(collection).doc(id).update({ data: { displayName: name } });
    return { name, rowName: name || defaultName(OPENID) };
  }
  if (event.action !== 'get') throw new Error('操作无效');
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
