const { date, doc, read, check } = require('../shared/core');
const { account, tier, credit } = require('../shared/growth');
module.exports = (user, { day }) => account(user, async (p, tx) => {
  check(day === date(), '日期已变更');
  if (date(p.lastDailyClaimAt) === day) return;
  check(await read(doc(tx, 'matches', day)), '今日对局暂未开放');
  const now = Date.now();
  check(day === date(now), '日期已变更');
  return { ...credit(p, tier(p.maxBalance).daily), lastDailyClaimAt: now };
});
