const { check, date, doc, read, pickId, profileName, userScope } = require('./core');

const tiers = [
  ['斗者', 0, 10, 75], ['斗师', 60, 15, 65], ['大斗师', 150, 30, 65],
  ['斗灵', 350, 65, 65], ['斗王', 800, 145, 60], ['斗皇', 1800, 320, 60],
  ['斗宗', 4000, 600, 60], ['斗尊', 10000, 1200, 60], ['斗圣', 30000, 2500, 60],
  ['斗帝', 100000, 5000, 60],
].map(([title, threshold, daily, rate], i) => ({ level: i + 1, title, threshold, daily, rate, ad: Math.floor(daily / 2) }));

function tier(max) {
  return tiers.filter(t => max >= t.threshold).pop();
}
function initial() {
  return { balance: 0, maxBalance: 0, pendingStake: 0, stakesDebited: true, played: 0, wins: 0, displayName: '',
    lastDailyClaimAt: null, lastAdClaimAt: null, pendingDay: null, pendingRefund: null, createdAt: Date.now() };
}
function credit(p, delta) {
  const balance = p.balance + delta;
  check(Number.isSafeInteger(balance) && balance >= 0, '余额超出范围');
  return { balance, maxBalance: Math.max(balance, p.maxBalance) };
}
async function account(user, change) {
  const { db, id } = user;
  return db.runTransaction(async tx => {
    const ref = doc(tx, 'profiles', id);
    const saved = await read(ref);
    const migration = saved && await debitLegacy(tx, id, saved);
    const p = saved ? { ...saved, ...migration } : initial();
    const patch = await change(p, tx);
    if (patch || migration) {
      const data = { ...migration, ...patch, updatedAt: Date.now() };
      if (saved) await ref.update({ data });
      else await ref.set({ data: { ...p, ...data } });
    }
    return accountState(user, { ...p, ...patch });
  });
}
// 旧版余额包含所有待结算本金。扣款与标记必须在同一事务内写入。
async function debitLegacy(db, id, p) {
  if (p.stakesDebited) return null;
  let pendingStake = p.pendingStake;
  if (pendingStake == null && p.pendingDay) {
    const pick = await read(doc(db, 'picks', pickId(p.pendingDay, id)));
    check(pick?.delta === null && pick.openid === id && pick.stake > 0, '待结算记录异常');
    pendingStake = pick.stake;
  }
  pendingStake = pendingStake ?? 0;
  check(Number.isSafeInteger(pendingStake) && pendingStake >= 0 && pendingStake <= p.balance, '待结算金额异常');
  return { balance: p.balance - pendingStake, pendingStake, stakesDebited: true };
}
async function summary(db, id, day, includeName = false) {
  const ref = doc(db, 'profiles', id);
  const p = await read(ref) || initial();
  const migration = await debitLegacy(db, id, p);
  if (migration) {
    await ref.update({ data: migration });
    Object.assign(p, migration);
  }
  const growth = describe(p, day);
  return includeName ? { ...growth, name: profileName(id, p.displayName) } : growth;
}

// 复用事务内已读取的账户，仅返回页面所需字段。
function accountState(user, p) {
  const day = date();
  return { scope: userScope(user), day, growth: describe(p, day) };
}
function describe(p, day) {
  const { balance, maxBalance, played, wins, pendingStake } = p;
  const current = tier(maxBalance);
  const next = tiers[current.level];
  return {
    balance, maxBalance, played, wins, pendingStake, stakesDebited: true,
    current, next: next || null,
    progress: next ? (maxBalance - current.threshold) / (next.threshold - current.threshold) : 1,
    claimed: date(p.lastDailyClaimAt) === day, adClaimed: date(p.lastAdClaimAt) === day,
    isAdmin: p.isAdmin === true,
  };
}
module.exports = { tiers, tier, credit, account, accountState, debitLegacy, summary };
