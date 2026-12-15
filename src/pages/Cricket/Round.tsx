import { Button, Image, Input, ScrollView, Text, View } from "@tarojs/components";
import { useEffect, useState } from "react";
import coinIcon from "../../assets/icons/coin.svg";
import { getCharacterArtwork, getCharacterAvatar } from "../CardCharacterAssociation/avatars";
import { Arena, Fighter, Home, signed } from "./api";
import s from "./index.module.less";

function countdown(ms: number) {
  const sec = Math.max(0, Math.ceil(ms / 1000));
  return [Math.floor(sec / 3600), Math.floor(sec / 60) % 60, sec % 60].map(v => String(v).padStart(2, "0")).join(":");
}
function RoundTime({ day, deadline, onExpire }: {
  day: string; deadline: number; onExpire: (deadline: number) => void;
}) {
  const [remaining, setRemaining] = useState(() => deadline - Date.now());
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const ms = deadline - Date.now();
      setRemaining(ms);
      if (ms <= 0) {
        if (deadline) onExpire(deadline);
        return;
      }
      // 对齐下一次秒数变化，避免计时器延迟累积。
      timer = setTimeout(tick, ms % 1000 || 1000);
    };
    tick();
    return () => clearTimeout(timer);
  }, [deadline, onExpire]);
  return <Text className={s.hint}>{remaining > 0 && `距截止 ${countdown(remaining)} · `}{day.slice(5)}</Text>;
}

function Portrait({ fighter }: { fighter: Fighter }) {
  const [failed, setFailed] = useState(false);
  const key = fighter.avatarKey;
  const artwork = key.startsWith("https://") ? key : getCharacterArtwork(key);
  const src = artwork || getCharacterAvatar(key);
  const padded = fighter.name === "雷电将军" ||
    (fighter.type === "character" && src.startsWith("https://patchwiki.biligame.com/images/ys/"));
  return <View className={s.portraitFrame}>
    {src && !failed ? <Image className={`${s.portrait} ${artwork ? s.artwork : ""} ${padded ? s.paddedArtwork : ""}`}
      mode="aspectFit" src={src} onError={() => setFailed(true)} />
      : <View className={s.placeholder}>{fighter.name.slice(0, 1)}</View>}
  </View>;
}
function PickAmount({ stake, delta, right }: { stake: number; delta: number | null; right: boolean }) {
  const tone = delta === null ? s.pendingAmount : delta > 0 ? s.profit : delta < 0 ? s.loss : "";
  return <View className={`${s.coinAmount} ${s.pickAmount} ${right ? s.pickRight : ""} ${tone}`}>
    <Image className={s.coin} src={coinIcon} mode="aspectFit" />
    <Text>{delta === null ? stake : signed(delta)}</Text>
  </View>;
}
function Duel({ arena, pick, bet, disabled }: {
  arena: Arena; pick?: Home["today"]; bet?: (id: string) => void; disabled?: boolean;
}) {
  function side(f: Fighter) {
    const tone = !arena.winnerId ? "" : arena.winnerId === f.id ? s.active : s.loser;
    return <View className={`${s.fighter} ${tone}`}>
      <Portrait key={f.id} fighter={f} />
      <View className={s.name}>{f.name}</View>
      <View className={s.tags}>
        <Text className={s.level}>Lv.{f.battleLevel}</Text>
        {f.battleTags.map(t => <Text key={t}>{t}</Text>)}
      </View>
    </View>;
  }
  return <View className={s.duel}>
    {side(arena.left)}<View className={s.vs}>VS</View>{side(arena.right)}
    {pick && <PickAmount stake={pick.stake} delta={pick.delta} right={pick.choiceId === arena.right.id} />}
    {bet && <>
      <Button className={s.bet} disabled={disabled} onClick={() => bet(arena.left.id)}>下注</Button>
      <Button className={s.bet} disabled={disabled} onClick={() => bet(arena.right.id)}>下注</Button>
    </>}
  </View>;
}

function Rules({ home, close }: { home: Home; close: () => void }) {
  return <View className={s.mask} onClick={close}><View className={`${s.dialog} ${s.rulesDialog}`} onClick={event => event.stopPropagation()}>
    <ScrollView scrollY className={s.rules}>
      <View className={s.ruleHeading}>一、斗蛐蛐</View>
      <View className={s.paragraph}>每天北京时间 00:00，系统从所有角色和魔物中随机抽出两位不同的对手。所有人看到的对阵相同，双方的战斗等级在 Lv.80 至 Lv.90 之间随机生成，仅本场有效。</View>
      <View className={s.paragraph}>等级高的一方通常更有优势，低等级的一方也有机会获胜。对战双方都有机会获得随机标签，标签可能会影响胜负。</View>

      <View className={s.ruleHeading}>二、竞猜</View>
      <View className={s.paragraph}>每天 23:50 截止下注。在「今日对阵」中选好支持对象，点击对应的「下注」按钮。下注至少 1 枚，只能填整数。「梭哈」会填入全部可用余额，点击「提交」才会下注。每场只能提交一次，不能改选、追加或撤销。</View>
      <View className={s.paragraph}>下注成功后立即扣除投入的竞猜币。结算时，猜对返还投入的 2 倍，含本金。猜错按下注时的成长等级返还部分本金，不足 1 枚的部分舍去。下注后升级不会改变本场返还比例。</View>
      <View className={s.paragraph}>开奖后，在「获取竞猜币」里点击「历史竞猜结算」，一次结清所有已开奖的竞猜。查看战况不会自动结算，错过当天也可以补结算。</View>
      <View className={s.paragraph}>卡片右下角的黑色数字是尚未结算的投入金额。结算后，绿色数字表示净赚，红色数字表示净亏。往期记录可在「我的」中查看。</View>

      <View className={s.ruleHeading}>三、成长</View>
      <View className={s.paragraph}>从 Lv.1 斗者起步，历史最高余额达到下表门槛时自动升级，最高为 Lv.10 斗帝。余额下降不会降级。在「我的」中可以查看历史最高余额和升级进度。</View>
      <View className={s.paragraph}>每日免费领取和观看广告各限一次，顺序不限。下注后或截止后仍可领取，次日 00:00 重置，过期不补。</View>
      <View className={s.paragraph}>每次领取按当时的成长等级计算。完整观看广告可获得每日免费额度的一半，向下取整。若第一次领取后升级，第二次领取按新等级计算。</View>
      <View className={s.grid}><Text>称号</Text><Text>余额门槛</Text><Text>每日免费</Text><Text>看广告</Text><Text>猜错返还</Text></View>
      {home.tiers.map(t => <View key={t.level} className={s.grid}>
        <Text>{t.title}</Text><Text>{t.threshold}</Text><Text>{t.daily}</Text><Text>{t.ad}</Text><Text>{t.rate}%</Text>
      </View>)}
    </ScrollView>
    <Button className={s.primary} onClick={close}>知道了</Button>
  </View></View>;
}

type Props = {
  home: Home; deadline: number; disabled: boolean; busy: string; retryAd: boolean;
  write: (action: "claimDaily" | "claimAd" | "submitPick" | "settleAll", params?: Record<string, unknown>) => void;
  mine: () => void;
};
export default function Round({ home, deadline, disabled, busy, retryAd, write, mine }: Props) {
  const [choice, choose] = useState("");
  const [amount, setAmount] = useState("");
  const [rules, setRules] = useState(false);
  const { match, growth, today, report, day } = home;
  const [expiredDeadline, setExpiredDeadline] = useState(0);
  const { balance: total, current, claimed, adClaimed, pendingStake } = growth;
  const waiting = pendingStake > (today?.stake || 0);
  const balance = growth.stakesDebited ? total : total - pendingStake;
  const closed = expiredDeadline === deadline || Date.now() >= deadline;
  const canPick = !!match && !today && !closed;
  function openBet(id: string) {
    setAmount("");
    choose(id);
  }
  const name = (id: string) => match?.left.id === id ? match.left.name : match?.right.name;
  const stake = Number(amount);
  const valid = /^\d+$/.test(amount) && Number.isSafeInteger(stake) && stake >= 1 && stake <= balance;
  const refund = Math.floor(stake / 100) * current.rate + Math.floor(stake % 100 * current.rate / 100);
  const remaining = balance - stake;
  const payout = stake * 2;
  return <>
    <View className={s.row}>
      <View className={s.wallet} onClick={mine}>
        <Image className={s.coin} src={coinIcon} mode="aspectFit" />
        <Text className={s.title}>{balance}</Text>
      </View>
      <Button className={`${s.small} ${s.rulesButton}`} onClick={() => setRules(true)}>详细规则</Button>
    </View>
    {report?.match && report.choiceId && <View className={s.roundSection}>
      <View className={s.row}>
        <View className={s.sectionHeading}><View className={s.sectionMarker} /><Text className={s.sectionTitle}>昨日战况</Text></View>
        <Text className={s.hint}>{report.day.slice(5)}</Text>
      </View>
      <Duel arena={report.match} pick={report} />
    </View>}
    <View className={s.roundSection}>
      <View className={s.row}>
        <View className={s.sectionHeading}><View className={s.sectionMarker} /><Text className={s.sectionTitle}>今日对阵</Text></View>
        <RoundTime day={day} deadline={deadline} onExpire={setExpiredDeadline} />
      </View>
      {match ? <Duel arena={match} pick={today} bet={canPick ? openBet : undefined}
        disabled={disabled} /> : <View>今日对局暂未开放</View>}
    </View>
    <View className={s.tasks}>
      <View className={s.sectionHeading}><View className={s.sectionMarker} /><Text className={s.sectionTitle}>获取竞猜币</Text></View>
      {waiting && <View className={s.task}>
        <Text className={s.taskTitle}>历史竞猜结算</Text>
        <Button className={s.taskButton} disabled={disabled} onClick={() => write("settleAll")}>
          {busy === "settleAll" ? "结算中" : "结算"}
        </Button>
      </View>}
      <View className={s.task}>
        <Text className={s.taskTitle}>每日领取 · 竞猜币+{current.daily}</Text>
        <Button className={s.taskButton} disabled={disabled || !match || claimed} onClick={() => write("claimDaily")}>
          {claimed ? "已领取" : "领取"}
        </Button>
      </View>
      <View className={s.task}>
        <Text className={s.taskTitle}>观看广告 · 竞猜币+{current.ad}</Text>
        <Button className={s.taskButton} disabled={disabled || adClaimed} onClick={() => write("claimAd")}>
          {adClaimed ? "已领取" : busy === "claimAd" ? "加载中" : retryAd ? "重试" : "观看"}
        </Button>
      </View>
    </View>
    {rules && <Rules home={home} close={() => setRules(false)} />}
    {canPick && choice && <View className={`${s.mask} ${s.betMask}`} catchMove onClick={() => choose("")}>
      <View className={s.dialog} onClick={event => event.stopPropagation()}>
        <View className={s.row}>
          <Text className={s.title}>支持「{name(choice)}」</Text>
          <View className={s.coinAmount}>
            <Image className={s.coin} src={coinIcon} mode="aspectFit" />
            <Text>{balance}</Text>
          </View>
        </View>
        <View className={s.row}>
          <Input type="number" maxlength={16} className={s.input} value={amount} placeholder="输入下注枚数"
            disabled={disabled} onInput={e => setAmount(e.detail.value)} />
          <Button className={s.allIn} disabled={disabled || balance < 1} onClick={() => setAmount(String(balance))}>梭哈</Button>
        </View>
        {balance < 1 && <View className={s.hint}>余额不足，至少需要 1 枚竞猜币</View>}
        {valid ? <View className={s.hint}>
          <View>正确：余额({remaining})+正确结算({payout})={remaining + payout}</View>
          <View>错误：余额({remaining})+错误返还({refund})={remaining + refund}</View>
        </View>
          : amount && balance > 0 && <View className={s.hint}>请输入 1 至 {balance} 的整数</View>}
        <View className={s.actions}>
          <Button className={s.small} onClick={() => choose("")}>取消</Button>
          <Button className={s.primary} disabled={disabled || !valid} onClick={() => {
            if (disabled || !valid) return;
            choose("");
            write("submitPick", { stake, choiceId: choice, expectedLevel: current.level });
          }}>提交</Button>
        </View>
      </View>
    </View>}
  </>;
}
