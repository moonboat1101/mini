const { publishedFilter } = require("../shared/utils");

const SERVER_UID_PATTERNS = {
  official: "^[1-4][0-9]{8}$",
  bilibili: "^5[0-9]{8}$",
  // 外服包含其余九位 UID 和所有十位 UID。
  overseas: "^([06-9][0-9]{8}|[0-9]{10})$",
};

/** 返回近 32 天更新过的已发布资料；服务器仅在查询时由 UID 计算，不写入数据库。 */
module.exports = async function getMarket(db, event) {
  const users = db.collection("users");
  const page = Math.max(0, Number(event.page) || 0);
  const pageSize = Math.min(20, Math.max(1, Number(event.pageSize) || 10));
  const ownedFilterIds = Array.isArray(event.ownedFilterIds) ? event.ownedFilterIds.filter(Boolean) : [];
  const wantedFilterIds = Array.isArray(event.wantedFilterIds) ? event.wantedFilterIds.filter(Boolean) : [];
  const serverFilter = ["official", "bilibili", "overseas"].includes(event.serverFilter) ? event.serverFilter : "all";
  const _ = db.command;
  const query = publishedFilter(db);

  // 对方“想要”包含我的多余牌，且对方“多余”包含我想要的牌。
  if (ownedFilterIds.length) query.wantedIds = _.in(ownedFilterIds);
  if (wantedFilterIds.length) query.ownedIds = _.in(wantedFilterIds);

  if (serverFilter !== "all") {
    query.uid = db.RegExp({ regexp: SERVER_UID_PATTERNS[serverFilter] });
  }

  // 多取一条判断是否还有下一页，避免末页刚好满页时多发一次请求。
  const result = await users.where(query)
    .orderBy("updatedAt", "desc")
    .skip(page * pageSize)
    .limit(pageSize + 1)
    .get();
  const profiles = result.data || [];
  return { profiles: profiles.slice(0, pageSize), hasMore: profiles.length > pageSize };
};
