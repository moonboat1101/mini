const { findUser } = require("./utils");

module.exports = async function getUser(user, legacyId) {
  return {
    authenticated: Boolean(user.openid),
    profile: await findUser(user, legacyId),
  };
};
