const { publishedFilter } = require("../shared/utils");

/**
 * 统计近 32 天更新过的公开交换资料的圣牌稀有值。
 * 每出现一次“想要”记 -1；每出现一次“多余”记 +1；数值越小越稀有。
 */
module.exports = async function getRarityRanking(db) {
  const users = db.collection("users");
  const scores = {};
  // wx-server-sdk 云函数端单次查询最多可取 1,000 条；小程序端才是 20 条限制。
  const batchSize = 1000;
  let offset = 0;
  let totalProfiles = 0;
  const query = publishedFilter(db);

  while (true) {
    const result = await users.where(query)
      .field({ ownedIds: true, wantedIds: true })
      .skip(offset)
      .limit(batchSize)
      .get();
    const profiles = result.data || [];
    totalProfiles += profiles.length;

    profiles.forEach((profile) => {
      (profile.wantedIds || []).forEach((id) => { scores[id] = (scores[id] || 0) - 1; });
      (profile.ownedIds || []).forEach((id) => { scores[id] = (scores[id] || 0) + 1; });
    });

    if (profiles.length < batchSize) break;
    offset += batchSize;
  }

  return { totalProfiles, scores };
};
