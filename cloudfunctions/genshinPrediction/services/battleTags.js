const { randomInt } = require('crypto');
const pool = [
  ['pine', '松间风', 2, 'snow'], ['snow', '岩上雪', -2, 'pine'],
  ['lamp', '雾中灯', 3, null, d => d < 0], ['moon', '水中月', -3, null, d => d > 0],
  ['stars', '双星轨', 3, 'lake', d => !d], ['lake', '镜面湖', -2, 'stars', d => Math.abs(d) <= 2],
  ['tide', '潮间石', 4, null, d => d <= -5], ['cloud', '云上影', -2, null, d => d >= 5],
  ['rain', '林间雨', 1, 'sand'], ['sand', '沙上纹', -1, 'rain'],
];
function tags(diff) {
  const roll = randomInt(100);
  const count = roll < 20 ? 0 : roll < 75 ? 1 : 2;
  let available = pool.filter(t => !t[4] || t[4](diff));
  const result = [];
  while (result.length < count) {
    const [id, name, , exclude] = available[randomInt(available.length)];
    result.push({ id, name });
    available = available.filter(t => t[0] !== id && t[0] !== exclude);
  }
  return result;
}
function score(fighter) {
  const total = fighter.battleTags.reduce((n, t) => n + pool.find(row => row[0] === t.id)[2], 0);
  return Math.max(-4, Math.min(4, total));
}
function probability(left, right) {
  return Math.max(35, Math.min(65, 50 + 1.5 * (left.battleLevel - right.battleLevel) + score(left) - score(right)));
}
module.exports = { tags, probability };
