const { limit, check, userScope } = require('../shared/core');
module.exports = async (user, params) => {
  const { db, id } = user;
  if (params.scope) check(params.scope === userScope(user), '请重新进入');
  const n = limit(params.limit), filter = { openid: id };
  if (params.beforeDay != null) {
    check(typeof params.beforeDay === 'string' && /^\d{4}-\d\d-\d\d$/.test(params.beforeDay), '日期无效');
    filter.day = db.command.lt(params.beforeDay);
  }
  const { data } = await db.collection('cricket_picks').where(filter).orderBy('day', 'desc')
    .field({ _id: false, day: true, stake: true, delta: true }).limit(n + 1).get();
  return { rows: data.slice(0, n), next: data.length > n ? data[n - 1].day : null };
};
