const crypto = require('crypto');
const { cardLimit, updateUser } = require('../shared/utils');

const pick = items => items[crypto.randomInt(items.length)];
const chance = (numerator, denominator) => crypto.randomInt(denominator) < numerator;

module.exports = function draw(user) {
  const catalog = require('../catalog.json');
  return updateUser(user, state => {
    if (state.chances < 1) throw new Error('抽卡次数不足');
    const count = state.drawCount || 0;
    const introHit = !state.introWildcard && count < 3 && (count === 2 || chance(count === 0 ? 33 : 66, 100));
    const copiesOf = card => state.ownedIds.filter(ownedId => ownedId === card.id).length;
    const rarity = introHit || ((count >= 3 || state.introWildcard) && chance(1, 15)) ? 'rainbow' : (chance(1, 4) ? 'gold' : 'purple');
    // null 代表万能卡，其持有数量单独存储且没有上限。
    const pool = catalog.filter(c => c.rarity === rarity);
    if (rarity === 'rainbow') pool.push(null);
    const isOwned = card => card ? copiesOf(card) > 0 : state.wildcards > 0;
    const isAvailable = card => !card || copiesOf(card) < cardLimit(card);
    const missing = pool.filter(card => !isOwned(card));
    const owned = pool.filter(isOwned);
    const duplicate = missing.length === 0 || (owned.length > 0 && chance(1, 5));
    const preferred = (duplicate ? owned : missing).filter(isAvailable);
    const available = pool.filter(isAvailable);
    // 所选分组为空时使用另一组；整个等级均满额时仍从该等级抽取。
    const card = introHit ? null : pick(preferred.length ? preferred : available.length ? available : pool);
    state.chances--; state.drawCount = count + 1;
    if (introHit) state.introWildcard = true;
    if (!card) { state.wildcards++; return { wildcard: true }; }
    else {
      const copies = copiesOf(card);
      const limit = cardLimit(card);
      if (copies < limit) state.ownedIds.push(card.id);
      return { card, duplicate: copies > 0 };
    }
  });
};
