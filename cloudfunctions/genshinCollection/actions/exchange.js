const { cardLimit, updateUser } = require('../shared/utils');

module.exports = function exchange(user, cardId) {
  const card = require('../catalog.json').find(item => item.id === cardId);
  if (!card) throw new Error('卡牌不存在或已经拥有');
  return updateUser(user, state => {
    if (state.ownedIds.filter(id => id === cardId).length >= cardLimit(card)) {
      throw new Error('卡牌不存在或已满额');
    }
    if (state.wildcards < 1) throw new Error('万能卡不足');
    state.wildcards--;
    state.ownedIds.push(cardId);
    return { card };
  });
};
