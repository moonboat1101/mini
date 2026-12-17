const cloud = require('wx-server-sdk');
const crypto = require('crypto');
const getUser = require('./actions/getUser');
const claim = require('./actions/claim');
const draw = require('./actions/draw');
const exchange = require('./actions/exchange');
const { getLeaderboard, saveName } = require('./actions/leaderboard');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

exports.main = async event => {
  const { OPENID } = cloud.getWXContext();
  if (!OPENID) throw new Error('无法获取用户身份');
  const id = crypto.createHash('sha256').update(OPENID).digest('hex');
  const user = { db, id, openid: OPENID };

  switch (event.action) {
    case 'get': return getUser(user);
    case 'claim': return claim(user, event.source);
    case 'draw': return draw(user);
    case 'exchange': return exchange(user, event.cardId);
    case 'getLeaderboard': return getLeaderboard(user);
    case 'saveName': return saveName(user, event.name);
    default: throw new Error('操作无效');
  }
};
