import { Button, View } from "@tarojs/components";
import Taro, { useDidHide, useDidShow, usePullDownRefresh, useRouter } from "@tarojs/taro";
import { useEffect, useRef, useState } from "react";
import SlidingNavigation from "../../components/SlidingNavigation";
import { AccountState, call, Home, message, Profile, signed, toast, watchVideo } from "./api";
import { cachedRanking, clearRanking, Ranking, saveRanking } from "./ranking";
import Round from "./Round";
import { Mine, Leaders } from "./Mine";
import { calendarDays, MineHistory } from "./DailyStatus";
import s from "./index.module.less";
import layout from "./layout.module.less";

export default function GenshinPrediction() {
  const route = useRouter();
  const [tab, setTab] = useState(route.params.tab === "mine" ? "mine" : "round");
  const [home, setHome] = useState<Home>();
  const [profile, setProfile] = useState<Profile>();
  const [history, setHistory] = useState<MineHistory>();
  const [isAdmin, setIsAdmin] = useState(false);
  const [ranking, setRanking] = useState<Ranking>();
  const [deadline, setDeadline] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const visible = useRef(false);
  const lock = useRef(false);
  const seq = useRef(0);
  const reward = useRef<{ day: string; ticket: string; scope: string }>();
  const [retryAd, setRetryAd] = useState(false);
  const scope = useRef("");
  const serverOffset = useRef<number | null>(null);
  const moreFailed = useRef(false);
  const showingLoading = useRef(false);

  function showLoading(title: string) {
    if (showingLoading.current) return;
    showingLoading.current = true;
    Taro.showLoading({ title, mask: true });
  }

  function hideLoading() {
    if (!showingLoading.current) return;
    showingLoading.current = false;
    Taro.hideLoading();
  }

  function stop(keepLoading = false) {
    if (!keepLoading) hideLoading();
    seq.current++;
  }
  function leave() {
    visible.current = false;
    serverOffset.current = null;
    setDeadline(0);
    stop();
    setRanking(undefined);
    setIsAdmin(false);
  }

  function acceptAccount(accountScope: string, admin: boolean, time: number) {
    serverOffset.current = time - Date.now();
    if (accountScope !== scope.current) {
      scope.current = accountScope;
      setHome(undefined);
      setProfile(undefined);
      setHistory(undefined);
      setRanking(undefined);
      reward.current = undefined;
      setRetryAd(false);
    }
    setIsAdmin(admin);
    if (!admin) {
      clearRanking();
      setRanking(undefined);
    }
  }

  async function fillCalendar(id: number, account: string, initial: MineHistory) {
    let page = initial;
    try {
      while (page.next && page.next > page.days[0]) {
        const { data } = await call("listHistory", { beforeDay: page.next, scope: account });
        if (seq.current !== id) return;
        page = { ...page, rows: [...page.rows, ...data.rows], next: data.next };
        setHistory(page);
      }
    } catch {
      if (seq.current === id) setHistory({ ...page, incomplete: true });
    }
  }

  async function load(current = tab, more = false): Promise<Home | undefined> {
    if (!visible.current) return;
    stop(current === "round" && lock.current);
    const id = seq.current;
    if (current === "rank" && isAdmin && serverOffset.current !== null) {
      const cache = cachedRanking(scope.current, Date.now() + serverOffset.current);
      if (cache) {
        setRanking(cache);
        setError("");
        setLoading(false);
        return;
      }
    }
    setLoading(true);
    if (more || (current === "round" && !home) || (current === "mine" && !profile) || (current === "rank" && !ranking)) {
      showLoading("正在加载");
    }
    setError("");
    moreFailed.current = more;
    if (current === "rank") setRanking(undefined);
    try {
      if (current === "mine") {
        if (more && profile && history?.next) {
          const { data } = await call("listHistory", { beforeDay: history.next, scope: profile.scope });
          if (id === seq.current) {
            const page = { ...history, rows: [...history.rows, ...data.rows], next: data.next, incomplete: false };
            setHistory(page);
            void fillCalendar(id, profile.scope, page);
          }
        } else {
          const { data, now: time } = await call("getMine");
          if (id !== seq.current) return;
          acceptAccount(data.profile.scope, data.profile.isAdmin, time);
          setProfile(data.profile);
          const page = { ...data.history, days: calendarDays(time) };
          setHistory(page);
          void fillCalendar(id, data.profile.scope, page);
        }
        return;
      }
      if (current === "rank") {
        const { data, now: time } = await call("listRanking");
        if (id !== seq.current) return;
        const next = { scope: data.scope || scope.current, at: time, rows: data.rows.slice(0, 10) };
        if (data.scope) {
          acceptAccount(data.scope, true, time);
          saveRanking(next);
        } else {
          // 旧云函数未返回账号标识时，仅展示本次结果。
          setIsAdmin(true);
        }
        setRanking(next);
        return;
      }
      let response = await call("getHome");
      if (id !== seq.current) return;
      if (response.now >= response.data.midnight) response = await call("getHome");
      if (id !== seq.current) return;
      const { data, now: time } = response;
      acceptAccount(data.scope, data.isAdmin, time);
      if (reward.current?.day !== data.day || reward.current?.scope !== data.scope || data.growth.adClaimed) {
        reward.current = undefined;
        setRetryAd(false);
      }
      setHome(data);
      setDeadline(data.cutoff - serverOffset.current!);
      return data;
    } catch (e) {
      if (id !== seq.current) return;
      const msg = message(e);
      if (msg === "无排行榜管理权限" || msg === "请重新进入") {
        clearRanking();
        setIsAdmin(false);
        setRanking(undefined);
        setHome(undefined);
        setProfile(undefined);
        setHistory(undefined);
        setTab("round");
        if (msg === "无排行榜管理权限") return load("round");
      }
      setError(msg);
    } finally {
      if (id === seq.current) {
        hideLoading();
        setLoading(false);
      }
    }
  }

  useDidShow(() => {
    visible.current = true;
    if (!lock.current) void load();
  });
  useDidHide(leave);
  useEffect(() => () => { visible.current = false; stop(); }, []);
  usePullDownRefresh(async () => {
    try { if (!lock.current) await load(); }
    finally { Taro.stopPullDownRefresh(); }
  });

  function navigate(value: string) {
    if (lock.current || tab === value) return;
    setTab(value);
    Taro.pageScrollTo({ scrollTop: 0, duration: 0 });
    void load(value);
  }

  async function rename(displayName: string) {
    if (lock.current || !profile) throw new Error("请稍后重试");
    lock.current = true;
    try {
      showLoading("保存中");
      const { data } = await call("updateDisplayName", { displayName });
      clearRanking();
      setRanking(undefined);
      setProfile({ ...profile, name: data.name });
    } finally {
      hideLoading();
      lock.current = false;
    }
  }

  async function write(action: "claimDaily" | "claimAd" | "submitPick" | "settleAll", params: Record<string, unknown> = {}) {
    if (!home || loading || error || lock.current) return;
    lock.current = true;
    setBusy(action);
    const requestId = seq.current;
    const offset = serverOffset.current ?? 0;
    let adClaimSent = false;
    let state: AccountState | undefined;
    let report = home.report;
    let time = 0;
    let failure = "";
    let result = "";
    try {
      if (action === "claimDaily") showLoading("领取中");
      if (action === "submitPick") showLoading("提交中");
      if (action === "claimAd") {
        if (!reward.current) {
          if (!home.ticket) throw new Error("广告暂不可用");
          showLoading("广告加载中");
          try { await watchVideo(hideLoading); }
          finally { hideLoading(); }
          reward.current = { day: home.day, scope: home.scope, ticket: home.ticket };
          setRetryAd(true);
        }
        if (visible.current) showLoading("领取中");
        params = { ticket: reward.current.ticket, isEnded: true, day: reward.current.day };
        adClaimSent = true;
      }
      if (action === "settleAll") {
        showLoading("结算中");
        let afterDay: string | null = null;
        let count = 0, delta = 0, waiting = 0;
        do {
          const page = await call("settleAll", afterDay ? { afterDay } : {});
          time = page.now;
          state = page.data.state ?? state;
          const settled = page.data.settled?.find(r => r.day === report?.day);
          if (report && settled) {
            report = { ...report, delta: settled.delta, match: { ...report.match, winnerId: settled.winnerId } };
          }
          count += page.data.count;
          delta += page.data.delta;
          waiting += page.data.waiting;
          afterDay = page.data.next;
        } while (afterDay);
        result = count ? `已结算 ${count} 场，净盈亏 ${signed(delta)} 枚${waiting ? "，其余待开奖" : ""}`
          : waiting ? "尚未开奖，请稍后再试" : "暂无可结算的竞猜";
      } else {
        const response = await call(action, { day: home.day, ...params });
        state = response.data;
        time = response.now;
      }
    } catch (e) { failure = message(e); }
    finally {
      let latest: Home | undefined;
      const currentTime = Date.now() + offset;
      // 未发起领奖时没有余额变更，恢复播放期间可能暂停的倒计时即可。
      if (action === "claimAd" && !adClaimSent && currentTime < home.midnight) {
        hideLoading();
        if (visible.current) setDeadline(home.cutoff - offset);
      } else if (visible.current && requestId === seq.current && !failure && state?.growth &&
          state.scope === home.scope && state.day === home.day && time < home.midnight) {
        const { growth } = state;
        latest = { ...home, growth, report, today: state.today ?? home.today,
          ticket: growth.adClaimed ? null : home.ticket, isAdmin: growth.isAdmin };
        acceptAccount(state.scope, growth.isAdmin, time);
        if (growth.adClaimed) {
          reward.current = undefined;
          setRetryAd(false);
        }
        setHome(latest);
        setDeadline(latest.cutoff - serverOffset.current!);
        hideLoading();
      } else {
        latest = await load("round");
      }
      const done = latest && home.scope === latest.scope && home.day === latest.day && (action === "claimAd" ? latest.growth.adClaimed :
        action === "settleAll" ? false :
        action === "claimDaily" ? latest.growth.claimed : latest.today?.choiceId === params.choiceId &&
          latest.today?.stake === params.stake);
      if (failure && !done && visible.current) toast(failure);
      if (result && visible.current) toast(result);
      lock.current = false;
      setBusy("");
    }
  }

  const disabled = loading || !!error || !!busy;
  const navigationItems = [
    { value: "round", label: "斗蛐蛐" },
    { value: "mine", label: "我的" },
    ...(isAdmin ? [{ value: "rank", label: "排行榜" }] : []),
  ];
  const more = () => { if (!disabled) void load(tab, true); };
  return <View className={layout.page}>
    {error && <View className={s.entry}>{error}
      {error !== "操作不可用" && <Button className={s.small} onClick={() => load(tab, moreFailed.current)}>重试</Button>}
    </View>}
    {tab === "round" && home && <Round key={home.scope + home.day}
      home={home} deadline={deadline} disabled={disabled} busy={busy} retryAd={retryAd} write={write}
      mine={() => navigate("mine")} />}
    {tab === "mine" && profile && history && <Mine key={profile.scope} profile={profile} history={history}
      disabled={disabled} more={more} rename={rename} />}
    {tab === "rank" && isAdmin && ranking && <Leaders cache={ranking} />}
    <SlidingNavigation key={navigationItems.length}
      className={navigationItems.length === 2 ? `${layout.navigation} ${layout.compactNavigation}` : layout.navigation}
      value={tab} onChange={navigate} items={navigationItems} />
  </View>;
}
