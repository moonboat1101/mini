const { doc, read, profileName, check, userScope } = require('../shared/core');
const { tier } = require('../shared/growth');

function row({ _id, displayName, maxBalance }, rank) {
  return { rank, name: profileName(_id, displayName), maxBalance,
    title: tier(maxBalance).title };
}

module.exports = async user => {
  const { db, id } = user;
  const self = await read(doc(db, 'profiles', id));
  check(self?.isAdmin === true, '无排行榜管理权限');
  const { data } = await db.collection('cricket_profiles')
    .where({ maxBalance: db.command.gte(0) })
    .orderBy('maxBalance', 'desc').orderBy('_id', 'asc')
    .field({ maxBalance: true, displayName: true }).limit(10).get();
  return { scope: userScope(user), rows: data.map((p, i) => row(p, i + 1)) };
};
