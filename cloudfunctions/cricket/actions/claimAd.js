const { date, check } = require('../shared/core');
const { account, tier, credit } = require('../shared/growth');
const { open, adScope } = require('../shared/tokens');

module.exports = (user, { day, ticket, isEnded }) => account(user, p => {
  const now = Date.now();
  check(day === date(now), '广告已跨日');
  if (date(p.lastAdClaimAt) === day) return;
  // isEnded comes from the client. The ticket authenticates eligibility, not playback.
  check(isEnded === true && open(adScope(user.id), ticket) === day, '广告奖励凭据无效');
  return { ...credit(p, tier(p.maxBalance).ad), lastAdClaimAt: now };
});
