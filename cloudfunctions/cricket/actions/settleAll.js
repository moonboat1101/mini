const { check, doc, read, pickId, date } = require('../shared/core');
const { credit, debitLegacy, accountState } = require('../shared/growth');
const settle = (user, { day }) => user.db.runTransaction(async tx => {
  const { id } = user;
  check(typeof day === 'string' && /^\d{4}-\d\d-\d\d$/.test(day) && day < date(), '尚未开奖');
  const key = pickId(day, id);
  const m = await read(doc(tx, 'matches', day));
  const ref = doc(tx, 'picks', key);
  const pick = await read(ref);
  check(pick && pick.openid === id && pick.day === day, '没有本场竞猜记录');
  if (pick.delta !== null) return null;
  if (m?.status !== 'DRAWN' || Date.now() < m.drawAt) return { waiting: true };
  check(m?.status === 'DRAWN' && Date.now() >= m.drawAt &&
    [m.left.id, m.right.id].includes(m.winnerId), '尚未开奖，请稍后刷新');
  const profile = doc(tx, 'profiles', id);
  const p = await read(profile);
  const legacy = p?.pendingDay === day;
  const refund = legacy ? p.pendingRefund : pick.refund;
  check(p && Number.isSafeInteger(refund) && refund >= 0 && refund < pick.stake, '待结算账户或返还金额异常');
  const migration = await debitLegacy(tx, id, p);
  const account = { ...p, ...migration };
  check(Number.isSafeInteger(pick.stake) && account.pendingStake >= pick.stake, '待结算金额异常');
  const won = pick.choiceId === m.winnerId;
  const payout = won ? m.payoutMultiplier * pick.stake : refund;
  const delta = payout - pick.stake;
  check(Number.isSafeInteger(delta) && Number.isSafeInteger(p.played + 1) && p.wins <= p.played, '结算数据异常');
  const data = { ...migration, ...credit(account, payout), played: p.played + 1, wins: p.wins + Number(won),
    pendingStake: account.pendingStake - pick.stake, ...(legacy ? { pendingDay: null, pendingRefund: null } : {}),
    updatedAt: Date.now() };
  await profile.update({ data });
  await ref.update({ data: { delta } });
  return { delta, winnerId: m.winnerId, state: accountState(user, { ...p, ...data }) };
});

// 按日期向前推进，已结算记录退出查询后也不会跳过下一页。
module.exports = async (user, { afterDay }) => {
  const { db, id } = user;
  const today = date();
  let day = db.command.lt(today);
  if (afterDay != null) {
    check(typeof afterDay === 'string' && /^\d{4}-\d\d-\d\d$/.test(afterDay) && afterDay < today, '日期无效');
    day = day.and(db.command.gt(afterDay));
  }
  const size = 5;
  const { data } = await db.collection('cricket_picks').where({ openid: id, delta: null, day })
    .orderBy('day', 'asc').field({ day: true }).limit(size + 1).get();
  let state = null, delta = 0, waiting = 0;
  const settled = [];
  for (const row of data.slice(0, size)) {
    const result = await settle(user, row);
    if (!result) continue;
    if (result.waiting) { waiting++; continue; }
    state = result.state;
    settled.push({ day: row.day, delta: result.delta, winnerId: result.winnerId });
    delta += result.delta;
  }
  return { count: settled.length, delta, waiting, state, settled, next: data.length > size ? data[size - 1].day : null };
};
