import Taro from "@tarojs/taro";
import { Rank } from "./api";

export type Ranking = { scope: string; at: number; rows: Rank[] };
const key = "moonboat-cricket-ranking-v1";
export function clearRanking() {
  try { Taro.removeStorageSync(key); } catch {}
}
function validRank(r: Rank) {
  return r && Number.isSafeInteger(r.rank) && r.rank > 0 && typeof r.name === "string" &&
    typeof r.title === "string" && Number.isSafeInteger(r.balance) && r.balance >= 0;
}
export function cachedRanking(scope: string, now: number): Ranking | null {
  try {
    const cache = Taro.getStorageSync(key);
    if (cache && cache.scope === scope && Number.isSafeInteger(cache.at) && now >= cache.at &&
      now - cache.at < 43200000 && Array.isArray(cache.rows) &&
      cache.rows.length <= 10 &&
      cache.rows.every((r: Rank, i: number) => validRank(r) && r.rank === i + 1)) return cache;
  } catch {}
  clearRanking();
  return null;
}
export function saveRanking(cache: Ranking) {
  try { Taro.setStorageSync(key, cache); } catch {}
}
export const stamp = (at: number) => new Date(at + 28800000).toISOString().slice(5, 16).replace("T", " ");
