import monthlyElements from "../../constants/genshinTheaterElements.json";
import { elements, type ElementId } from "./elements";

// 按 YYYY-MM 维护幻想真境剧诗限定元素；未配置的月份默认全选。
const schedule: Record<string, string[]> = monthlyElements;

export function getDefaultMonthlyElements(date = new Date()): ElementId[] {
  const month = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
  const configured = schedule[month];
  if (!configured) return elements.map(element => element.id);
  return configured.filter((id): id is ElementId => elements.some(element => element.id === id));
}
