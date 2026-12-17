const cloud = require("wx-server-sdk");
const getUser = require("./actions/getUser");
const saveUser = require("./actions/saveUser");
const claimMembership = require("./actions/claimMembership");
const getMarket = require("./actions/getMarket");
const hideProfile = require("./actions/hideProfile");
const getRarityRanking = require("./actions/getRarityRanking");

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

exports.main = async (event = {}) => {
  const { OPENID } = cloud.getWXContext();
  const user = { db, openid: OPENID };
  const profile = event.profile || {};

  switch (event.action) {
    case "getUser":
    case "login":
      if (!OPENID) return { authenticated: false, profile: null };
      return getUser(user, profile._id);
    case "saveUser":
      if (!OPENID) throw new Error("请先登录");
      return saveUser(user, profile);
    case "claimMembership":
      return claimMembership(user);
    case "getMarket":
      return getMarket(db, event);
    case "hideProfile":
      return hideProfile(user, event.targetProfileId);
    case "getRarityRanking":
      return getRarityRanking(db);
    default:
      throw new Error("Unsupported action");
  }
};
