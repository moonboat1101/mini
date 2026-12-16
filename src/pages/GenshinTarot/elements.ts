export type ElementId = "pyro" | "hydro" | "anemo" | "electro" | "dendro" | "cryo" | "geo";
export const elements: { id: ElementId; name: string; color: string; background: string; icon: string }[] = [
  { id: "pyro", name: "火", color: "#de7565", background: "rgba(222,117,101,.13)", icon: "\ue613" },
  { id: "hydro", name: "水", color: "#579dd7", background: "rgba(87,157,215,.13)", icon: "\ue612" },
  { id: "anemo", name: "风", color: "#59b59b", background: "rgba(89,181,155,.13)", icon: "\ue60d" },
  { id: "electro", name: "雷", color: "#a387d3", background: "rgba(163,135,211,.13)", icon: "\ue610" },
  { id: "dendro", name: "草", color: "#91ad55", background: "rgba(145,173,85,.13)", icon: "\ue60f" },
  { id: "cryo", name: "冰", color: "#7fbecb", background: "rgba(127,190,203,.13)", icon: "\ue60e" },
  { id: "geo", name: "岩", color: "#cda24e", background: "rgba(205,162,78,.13)", icon: "\ue611" },
];
