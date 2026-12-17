const { check } = require('../shared/core');
const { account } = require('../shared/growth');
module.exports = async (user, { displayName }) => {
  const name = typeof displayName === 'string' && displayName.trim();
  check(name && Array.from(name).length <= 10, '请输入 1 至 10 个字符的昵称');
  await account(user, () => ({ displayName: name }));
  return { name };
};
