const cloud = require("wx-server-sdk");
const getUser = require("./getUser");
const saveUser = require("./saveUser");
const claimMembership = require("./claimMembership");

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

exports.main = async (event) => {
  const { OPENID } = cloud.getWXContext();
  const user = { db, openid: OPENID };
  const profile = event.profile || {};

  switch (event.action) {
    case "get":
    case "login":
      return getUser(user, profile._id);
    case "save":
      return saveUser(user, profile);
    case "claimMembership":
      return claimMembership(user);
    default:
      throw new Error("Unsupported action");
  }
};
