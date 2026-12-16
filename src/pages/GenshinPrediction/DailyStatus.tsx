import { Text, View } from "@tarojs/components";
import { useState } from "react";
import { History, Page, signed } from "./api";
import s from "./index.module.less";

export type MineHistory = Page<History> & { days: string[]; incomplete?: boolean };

export function calendarDays(now: number) {
  // 与云函数一致使用北京时间，展示此前 26 个完整周和本周至今。
  const today = now + 8 * 3600000;
  const count = 26 * 7 + new Date(today).getUTCDay() + 1;
  return Array.from({ length: count }, (_, i) =>
    new Date(today - (count - 1 - i) * 86400000).toISOString().slice(0, 10));
}

const wins = ["#b2e8c6", "#69cd99", "#2aa76d", "#10734b"];
const losses = ["#ffcaca", "#ff9393", "#ec595c", "#b5273c"];

function color(delta?: number | null) {
  if (!delta) return "#e6e9ee";
  const amount = Math.abs(delta);
  return (delta > 0 ? wins : losses)[amount >= 10000 ? 3 : amount >= 3000 ? 2 : amount >= 1000 ? 1 : 0];
}

export function DailyStatus({ history: { rows, days, next, incomplete } }: { history: MineHistory }) {
  const [selected, select] = useState("");
  const records = new Map(rows.map(row => [row.day, row] as const));
  const pending = next && next > days[0];
  return <>
    {pending && <Text className={s.hint}>{incomplete ? "部分记录加载失败，下拉重试" : "加载历史中…"}</Text>}
    <View className={s.calendar}>
      {days.map((day, i) => {
        const row = records.get(day);
        const unknown = next && day < next;
        const detail = unknown ? (incomplete ? "加载失败" : "加载中") : !row ? "未参与"
          : "投入 " + row.stake + " · " + (row.delta === null ? "待结算" : "净盈亏 " + signed(row.delta));
        const column = Math.floor(i / 7);
        return <View key={day} className={selected === day ? s.selectedDay : s.day} aria-label={day + " " + detail}
          style={{ backgroundColor: unknown ? "#f6f7f9" : color(row?.delta) }}
          onClick={() => select(selected === day ? "" : day)}>
          {selected === day && <View className={s.tip}
            style={{ left: -Math.max(column - 12, Math.min(column, 7)) * 100 + "%" }}>
            <View>{day} 周{"日一二三四五六"[i % 7]}</View>
            <View>{detail}</View>
          </View>}
        </View>;
      })}
    </View>
    <View className={s.months}>
      {days.map((day, i) => {
        // 起始月不足四列时，给下一个月的标签留出空间。
        const firstMonth = i === 0 && days[27].slice(0, 7) === day.slice(0, 7);
        if (!firstMonth && !day.endsWith("-01")) return null;
        const week = Math.floor(i / 7);
        return <Text key={day} style={{ gridColumn: Math.max(1, Math.min(25, week)) + " / span 3",
          textAlign: week === 0 ? "left" : week === 26 ? "right" : "center" }}>
          {Number(day.slice(5, 7))}月
        </Text>;
      })}
    </View>
  </>;
}
