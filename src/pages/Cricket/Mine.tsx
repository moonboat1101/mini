import { DailyStatus, MineHistory } from "./DailyStatus";
import { Button, Image, Input, Text, View } from "@tarojs/components";
import { useRef, useState } from "react";
import coinIcon from "../../assets/icons/coin.svg";
import { message, Profile, Rank, signed } from "./api";
import { Ranking, stamp } from "./ranking";
import tag from "../CardExchangeMarket/components/MembershipTag/index.module.less";
import s from "./index.module.less";

type Paging = { disabled: boolean; more: () => void };
type MineProps = Paging & { profile: Profile; history: MineHistory; rename: (name: string) => Promise<void> };

function TitleTag({ title }: { title: string }) {
  return <View className={`${tag.tag} ${tag.starTag}`}><Text className={tag.label}>{title}</Text></View>;
}

export function Mine({ profile, history, rename, disabled, more }: MineProps) {
  const [shown, setShown] = useState(20);
  const waiting = history.next && history.next > history.days[0] && !history.incomplete;
  const [draft, edit] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const lock = useRef(false);
  const { current, next, progress, maxBalance, played, wins, name } = profile;
  const balance = profile.stakesDebited ? profile.balance : profile.balance - profile.pendingStake;
  async function save() {
    if (!draft?.trim() || disabled || lock.current) return;
    lock.current = true;
    setSaving(true);
    try {
      await rename(draft.trim());
      edit(null);
    } catch (e) { setError(message(e)); }
    finally { lock.current = false; setSaving(false); }
  }
  return <>
    <View className={s.card}>
      <View className={s.row}>
        <View className={s.identity}>
          <Text className={s.title}>{name}</Text>
          <Text className={`iconfont ${s.editName}`} aria-label="修改昵称" aria-role="button"
            onClick={() => { if (!disabled) { edit(name); setError(""); } }}>{"\ue663"}</Text>
          <TitleTag title={current.title} />
        </View>
        <View className={s.coinAmount} aria-label={`当前余额 ${balance} 枚`}>
          <Image className={s.coin} src={coinIcon} mode="aspectFit" />
          <Text className={s.title}>{balance}</Text>
        </View>
      </View>
      <View>
        <View className={s.track}><View style={{ width: progress * 100 + "%" }} /></View>
        <View className={`${s.hint} ${s.progressInfo}`}>
          <Text className={s.progressTarget}>{next ? <>
            <Text className={s.strongNumber}>{maxBalance}/{next.threshold}</Text> · {next.title}
          </> : "斗帝 · 已满级"}</Text>
        </View>
      </View>
      <View className={s.columns}>
        <View className={s.stat}><Text className={s.hint}>当前余额</Text><View>{balance}</View></View>
        <View className={s.stat}><Text className={s.hint}>最高竞猜币</Text><View>{maxBalance}</View></View>
        <View className={s.stat}><Text className={s.hint}>胜率</Text><View>{played ? `${(100 * wins / played).toFixed(1)}%` : "—"}</View></View>
        <View className={s.stat}><Text className={s.hint}>总局数</Text><View>{played}</View></View>
      </View>
    </View>
    <View className={s.card}>
      <DailyStatus history={history} />
    </View>
    <View className={s.card}>
      <View className={s.title}>竞猜记录</View>
      {!history.rows.length && <View className={s.hint}>还没有竞猜记录</View>}
      {history.rows.slice(0, shown).map(r => <View key={r.day} className={s.row}>
        <Text className={s.strongNumber}>{r.day.slice(5)}</Text>
        {r.delta === null ? <Text className={s.hint}>-</Text>
          : <Text className={`${s.strongNumber} ${r.delta > 0 ? s.profit : r.delta < 0 ? s.loss : ""}`}>{signed(r.delta)}</Text>}
      </View>)}
      {(history.next || history.rows.length > shown) && <Button className={s.small}
        disabled={disabled || (!!waiting && shown >= history.rows.length)}
        onClick={() => {
          if (shown >= history.rows.length) more();
          setShown(shown + 20);
        }}>加载更多</Button>}
    </View>
    {draft !== null && <View className={s.mask}><View className={s.dialog}>
      <Input className={s.input} value={draft} disabled={saving} onInput={e => edit(e.detail.value)} placeholder="1 至 10 个字符" />
      {error && <View className={s.hint}>{error}</View>}
      <View className={s.actions}>
        <Button className={s.small} disabled={saving} onClick={() => edit(null)}>取消</Button>
        <Button className={s.primary} disabled={saving || disabled || !draft.trim()} onClick={save}>保存</Button>
      </View>
    </View></View>}
  </>;
}

function LeaderRow({ row }: { row: Rank }) {
  return <View className={s.leaderRow}>
    <View className={s.leaderIdentity}>
      <Text className={`${s.rank} ${row.rank <= 3 ? s["top" + row.rank] : ""}`}>{row.rank}</Text>
      <Text className={s.leaderName}>{row.name}</Text>
      {row.title && <TitleTag title={row.title} />}
    </View>
    <View className={s.leaderBalance}>
      <Image className={s.coin} src={coinIcon} mode="aspectFit" />
      <Text>{row.balance}</Text>
    </View>
  </View>;
}

export function Leaders({ cache }: { cache: Ranking }) {
  return <View>
    <View className={s.leaderNotice}>
      <Text className={s.leaderNoticeIcon}>✦</Text>
      <Text>数据存在一定延迟 · 更新于 {stamp(cache.at)}</Text>
    </View>
    {cache.rows.length ? <View className={s.leaderList}>
      {cache.rows.map(row => <LeaderRow key={row.rank} row={row} />)}
    </View> : <View className={s.leaderMessage}>暂无排行数据</View>}
  </View>;
}
