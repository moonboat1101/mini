const { today, updateUser } = require('../shared/utils');

module.exports = function claim(user, source) {
  if (!['daily', 'ad', 'share'].includes(source)) throw new Error('领取来源无效');
  const field = { daily: 'lastDaily', ad: 'lastAd', share: 'lastShare' }[source];
  return updateUser(user, state => {
    const date = today();
    if (state[field] === date) throw new Error('今天已经领取过了');
    state.chances++;
    state[field] = date;
  });
};
