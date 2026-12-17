const { findUser } = require("../shared/utils");

module.exports = async function saveUser(user, profile) {
  const users = user.db.collection("users");
  const existing = await findUser(user, profile._id);
  // 仅保存可编辑字段，保留云端会员和管理员信息。
  const data = {
    _openid: user.openid,
    uid: String(profile.uid || "").trim().replace(/\D/g, "").slice(0, 10),
    contactA: String(profile.contactA || "").trim().replace(/\D/g, "").slice(0, 16),
    contactB: String(profile.contactB || "").trim().slice(0, 32),
    avatarUrl: String(profile.avatarUrl || ""),
    activeTime: String(profile.activeTime || "").trim(),
    ownedIds: Array.isArray(profile.ownedIds) ? profile.ownedIds : [],
    wantedIds: Array.isArray(profile.wantedIds) ? profile.wantedIds : [],
    isPublished: Boolean(profile.isPublished),
    updatedAt: new Date().toISOString(),
  };
  if (existing) {
    await users.doc(existing._id).update({ data });
    return { _id: existing._id };
  }
  const created = await users.add({ data: { ...data, createdAt: Date.now() } });
  return { _id: created._id };
};
