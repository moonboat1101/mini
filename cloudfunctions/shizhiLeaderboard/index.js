const cloud = require('wx-server-sdk');
const crypto = require('crypto');
const catalog = require('./catalog.json');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();
const collection = 'shizhi_users';
const cards = new Map(catalog.map(card => [card.id, card.rarity]));

function summarize(user) {
  const ids = new Set((user.ownedIds || []).filter(id => cards.has(id)));
  const counts = { rainbow: 0, gold: 0, purple: 0 };
  ids.forEach(id => { counts[cards.get(id)]++; });
  if (user.wildcards > 0) counts.rainbow++;
  return { name: user.displayName || `微信用户 ${String(user._openid || '').slice(-6)}`, ...counts,
    total: ids.size + (user.wildcards > 0 ? 1 : 0), percentage: (100 * (ids.size + (user.wildcards > 0 ? 1 : 0)) / (catalog.length + 1)).toFixed(1) };
}
exports.main = async event => {
  const { OPENID } = cloud.getWXContext();
  if (!OPENID) throw new Error('无法获取用户身份');
  const id = crypto.createHash('sha256').update(OPENID).digest('hex');
  const caller = await db.collection(collection).doc(id).get();
  if (caller.data?.isAdmin !== true) throw new Error('无权访问排行榜');
  if (event.action === 'saveName') {
    if (typeof event.name !== 'string') throw new Error('名字无效');
    const name = event.name.trim();
    if (Array.from(name).length > 10) throw new Error('名字不能超过10个字符');
    await db.collection(collection).doc(id).update({ data: { displayName: name } });
    return { name };
  }
  if (event.action !== 'get') throw new Error('操作无效');
  const users = [];
  let offset = 0;
  while (true) {
    const page = await db.collection(collection).field({ _openid: true, displayName: true, ownedIds: true, wildcards: true }).orderBy('_id', 'asc').skip(offset).limit(100).get();
    users.push(...page.data);
    if (page.data.length < 100) break;
    offset += page.data.length;
  }
  const ranked = users.map(user => ({ id: user._id, ...summarize(user) }))
    .sort((a, b) => b.total - a.total || a.id.localeCompare(b.id));
  const index = ranked.findIndex(user => user.id === id);
  const row = (user, rank) => ({ rank, name: user.name, rainbow: user.rainbow, gold: user.gold, purple: user.purple, percentage: user.percentage });
  return { leaders: ranked.slice(0, 10).map((user, i) => row(user, i + 1)),
    me: index < 0 ? null : row(ranked[index], index + 1) };
};
