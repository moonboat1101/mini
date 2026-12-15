const { date, userScope } = require('../shared/core');
const { summary } = require('../shared/growth');

module.exports = async user => {
  const profile = await user.db.runTransaction(tx => summary(tx, user.id, date(), true));
  return { ...profile, scope: userScope(user) };
};
