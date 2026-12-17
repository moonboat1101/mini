const { collection, initialState, response } = require('../shared/utils');

module.exports = async function getUser({ db, id, openid }) {
  const users = db.collection(collection);
  const findUser = async () => (await users.where({ _id: id }).limit(1).get()).data[0];
  const existing = await findUser();
  if (existing) return response(openid, existing);

  // 只插入，不覆盖并发请求已创建的用户或已领取的奖励。
  const state = initialState(openid);
  try {
    await users.add({ data: { ...state, _id: id } });
  } catch (error) {
    const created = await findUser();
    if (!created) throw error;
    return response(openid, created);
  }
  return response(openid, state);
};
