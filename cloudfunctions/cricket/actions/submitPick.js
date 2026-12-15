const { date, check, doc, read, pickId } = require('../shared/core');
const { account, tier, credit } = require('../shared/growth');

const submit = (user, { day, choiceId, stake, expectedLevel }) => account(user, async (p, tx) => {
  check(typeof day === 'string' && /^\d{4}-\d\d-\d\d$/.test(day), '日期无效');
  const ref = doc(tx, 'picks', pickId(day, user.id));
  const prior = await read(ref);
  if (prior) {
    check(prior.choiceId === choiceId && prior.stake === stake, '本场已有竞猜');
    return;
  }
  const m = await read(doc(tx, 'matches', day));
  const now = Date.now();
  check(day === date(now) && m, '场次已变更');
  check(m.status === 'OPEN' && now >= m.opensAt && now < m.closesAt, '今日竞猜已截止');
  check([m.left.id, m.right.id].includes(choiceId), '请重新选择');
  check(Number.isSafeInteger(stake) && stake > 0 && stake <= p.balance, '请输入可用余额内的正整数');
  const pendingStake = p.pendingStake + stake;
  const { rate, level, daily } = tier(p.maxBalance);
  // 预留猜对收益及当天尚未领取的奖励，免费领取后可能升档。
  const free = date(p.lastDailyClaimAt) === day ? 0 : daily;
  const ad = date(p.lastAdClaimAt) === day ? 0 : tier(Math.max(p.maxBalance, p.balance + free)).ad;
  check(Number.isSafeInteger(pendingStake * 2), '待结算金额超出范围');
  credit(p, pendingStake * 2 - stake + free + ad);
  check(expectedLevel === level, '领取档位已变更，请重新确认');
  const refund = Math.floor(stake / 100) * rate + Math.floor(stake % 100 * rate / 100);
  await ref.set({ data: { openid: user.id, day, choiceId, stake, refund, delta: null } });
  return { balance: p.balance - stake, pendingStake };
});

module.exports = async (user, params) => {
  const state = await submit(user, params);
  const { choiceId, stake } = params;
  return { ...state, today: { choiceId, stake, delta: null } };
};
