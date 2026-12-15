const getGrowth = require('./getGrowth');
const listHistory = require('./listHistory');

module.exports = async user => {
  const [profile, history] = await Promise.all([getGrowth(user), listHistory(user, {})]);
  return { profile, history };
};
