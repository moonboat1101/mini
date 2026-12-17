const { findUser } = require("../shared/utils");

module.exports = async function hideProfile(user, targetProfileId) {
  const caller = user.openid ? await findUser(user) : null;
  if (caller?.isAdmin !== true) return { hidden: false, message: "仅管理员可隐藏资料" };

  const id = typeof targetProfileId === "string" ? targetProfileId.trim() : "";
  if (!id) return { hidden: false, message: "缺少目标资料 ID" };
  const result = await user.db.collection("users").doc(id).update({ data: { isPublished: false } });
  const hidden = result.stats.updated > 0;
  return { hidden, message: hidden ? "已隐藏" : "资料不存在或已隐藏" };
};
