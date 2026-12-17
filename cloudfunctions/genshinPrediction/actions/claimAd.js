const { date, check } = require('../shared/core');
const { account, tier, credit } = require('../shared/growth');

module.exports = (user, { day }) => account(user, p => {
  const now = Date.now();
  check(day === date(now), '广告已跨日');
  if (date(p.lastAdClaimAt) === day) return;
  return { ...credit(p, tier(p.maxBalance).ad), lastAdClaimAt: now };
});
