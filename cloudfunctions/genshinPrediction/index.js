const cloud = require('wx-server-sdk');
const { RuleError, check } = require('./shared/core');
const runDaily = require('./jobs/runDaily');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();
const actions = new Map([
  ['getHome', require('./actions/getHome')],
  ['getGrowth', require('./actions/getGrowth')],
  ['getMine', require('./actions/getMine')],
  ['updateDisplayName', require('./actions/updateDisplayName')],
  ['claimDaily', require('./actions/claimDaily')],
  ['claimAd', require('./actions/claimAd')],
  ['settleAll', require('./actions/settleAll')],
  ['submitPick', require('./actions/submitPick')],
  ['listHistory', require('./actions/listHistory')],
  ['listRanking', require('./actions/listRanking')],
]);

exports.main = async event => {
  const { OPENID: id, SOURCE, ENV: env } = cloud.getWXContext();
  if (SOURCE === 'wx_trigger') return runDaily(db);
  try {
    check(id, '请重新进入');
    const action = actions.get(event?.action);
    check(action, '操作不可用');
    const data = await action({ db, id, env }, event.params || {});
    return { ok: true, data: data || {}, now: Date.now() };
  } catch (e) {
    if (!(e instanceof RuleError)) console.error(e);
    return { ok: false, error: e instanceof RuleError ? e.message : '服务暂不可用，请重试' };
  }
};
