async function findUser({ db, openid }, legacyId) {
  const users = db.collection("users");
  const { data } = await users.where({ _openid: openid }).limit(1).get();
  if (data[0]) return data[0];

  // 兼容本机缓存的旧资料，只有尚未绑定微信身份的记录可以认领。
  if (legacyId) {
    try {
      const legacy = await users.doc(String(legacyId)).get();
      if (legacy.data && !legacy.data._openid) return legacy.data;
    } catch (_) {
      // 旧记录可能已被删除。
    }
  }
  return null;
}

// 交换市场和稀有排行共用同一批近 32 天公开资料。
function publishedFilter(db) {
  const cutoff = new Date(Date.now() - 32 * 24 * 60 * 60 * 1000).toISOString();
  return { isPublished: true, updatedAt: db.command.gte(cutoff) };
}

module.exports = { findUser, publishedFilter };
