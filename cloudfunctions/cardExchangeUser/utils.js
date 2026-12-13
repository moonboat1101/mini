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

module.exports = { findUser };
