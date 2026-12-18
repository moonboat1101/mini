import Taro from "@tarojs/taro";
import { cloudFunctions, wxCloud } from "../../services/cloud";

export type Tier = { level: number; title: string; threshold: number; daily: number; ad: number; rate: number };
export type Growth = {
  balance: number; maxBalance: number; pendingStake: number; stakesDebited?: boolean;
  current: Tier; next: Tier | null; progress: number; wins: number; played: number;
  isAdmin: boolean; claimed: boolean; adClaimed: boolean;
};
export type Profile = Growth & { name: string; scope: string };
export type Fighter = {
  id: string; name: string; avatarKey: string; type: "monster" | "character"; battleLevel: number; battleTags: string[];
};
export type Arena = { left: Fighter; right: Fighter; winnerId: string | null };
export type History = { day: string; stake: number; delta: number | null };
type PickRecord = Omit<History, "day"> & { choiceId: string };
export type Home = {
  day: string; midnight: number; cutoff: number; isAdmin: boolean; scope: string; growth: Growth;
  tiers: Tier[]; match: Arena | null; today: PickRecord | null;
  report: (PickRecord & { day: string; match: Arena }) | null;
};
export type Rank = { rank: number; title: string; name: string; maxBalance: number };
export type Page<T> = { rows: T[]; next: string | null };
export type AccountState = Pick<Home, "scope" | "day" | "growth"> & { today?: PickRecord };
type Responses = {
  getMine: { profile: Profile; history: Page<History> };
  getHome: Home; listHistory: Page<History>; listRanking: { scope: string; rows: Rank[] };
  updateDisplayName: { name: string }; claimDaily: AccountState; claimAd: AccountState; submitPick: AccountState;
  settleAll: {
    count: number; delta: number; waiting: number; next: string | null;
    state: AccountState | null; settled: { day: string; winnerId: string; delta: number }[];
  };
};
export async function call<K extends keyof Responses>(action: K, params: object = {}): Promise<{ data: Responses[K]; now: number }> {
  if (!wxCloud) throw new Error("请在微信小程序中打开");
  const request = wxCloud.callFunction({ name: cloudFunctions.prediction, data: { action, params } });
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error("请求超时")), 15000);
    });
    const { result } = await Promise.race([request, timeout]);
    if (!result?.ok) throw new Error(result?.error || "服务暂不可用");
    return result;
  } finally { clearTimeout(timer); }
}
export const message = (e: unknown) => e instanceof Error ? e.message : "请求失败，请重试";
export const toast = (title: string) => Taro.showToast({ title, icon: "none" });
export const signed = (n: number) => n > 0 ? "+" + n : String(n);

export function watchVideo(onShown: () => void) {
  return new Promise<void>((resolve, reject) => {
    const video = Taro.createRewardedVideoAd({ adUnitId: "adunit-bdd2ed836de17bce" });
    let finished = false;
    const cleanup = () => {
      finished = true;
      clearTimeout(timer);
      video.offClose(close);
      video.offError(fail);
    };
    const fail = () => {
      if (finished) return;
      cleanup();
      reject(new Error("广告加载失败，请稍后重试"));
    };
    const close = (result: { isEnded?: boolean }) => {
      cleanup();
      if (result?.isEnded === true) resolve();
      else reject(new Error("完整观看后才能领取"));
    };
    const timer = setTimeout(fail, 15000);
    video.onClose(close);
    video.onError(fail);
    video.show().catch(async () => {
      if (finished) return;
      await video.load();
      if (!finished) await video.show();
    }).then(() => {
      if (finished) return;
      clearTimeout(timer);
      onShown();
    }).catch(fail);
  });
}
