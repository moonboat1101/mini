const { doc, read, profileName, check, userScope } = require('../shared/core');
const { tier } = require('../shared/growth');

function row(p, rank) {
  return { rank, name: profileName(p._id, p.displayName), balance: p.balance,
    title: tier(p.maxBalance ?? p.balance).title };
}

module.exports = async user => {
  const { db, id } = user;
  const self = await read(doc(db, 'profiles', id));
  check(self?.isAdmin === true, '无排行榜管理权限');
  const { data } = await db.collection('cricket_profiles')
    .orderBy('balance', 'desc').orderBy('_id', 'asc')
    .field({ balance: true, maxBalance: true, displayName: true }).limit(10).get();
  return { scope: userScope(user), rows: data.map((p, i) => row(p, i + 1)) };
};
