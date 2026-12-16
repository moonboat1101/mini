import pokeballIcon from "../../assets/icons/pokeball.svg";

type Entry = { title: string; url: string };

type FeatureCard = Entry & {
  layout: "wide" | "half";
  subtitle: string;
  backgroundImage: string;
};

export const featureCards: FeatureCard[] = [
  {
    title: "月谕圣牌",
    subtitle: "· 交换市场\n· 稀有度排行\n· 角色关联",
    backgroundImage: "https://img.remit.ee/i/fXkpgnbr7xe2",
    url: "/pages/GenshinTarot/index",
    layout: "wide",
  },
  {
    title: "原神斗蛐蛐",
    subtitle: "每日一场 · 竞猜胜方",
    backgroundImage: "https://img.remit.ee/i/VAagzcyXdWkK",
    url: "/pages/GenshinPrediction/index",
    layout: "wide",
  },
  {
    title: "拾枝",
    subtitle: "· 集原神卡\n· 集原魔卡",
    backgroundImage: "https://img.remit.ee/i/sTAGE825dYCV",
    url: "/pages/GenshinCollection/index",
    layout: "half",
  },
  {
    title: "抽卡记录",
    subtitle: "· 统计\n· 分析\n· 本地缓存",
    backgroundImage: "https://img.remit.ee/i/MxBq85H4jHql",
    url: "/pages/GenshinGacha/index",
    layout: "half",
  },
  {
    title: "剧本杀",
    subtitle: "· 推理还原本测评\n· 个人打本记录\n· 好本安利",
    backgroundImage: "https://img.remit.ee/api/file/BQACAgUAAyEGAASHRsPbAAEaEnhqkZt-maeNLw-MbRC7GTcieiemvwACMSEAAmiKkVQEP-RhE-beCz0E.png",
    url: "/pages/ScriptRecord/index",
    layout: "wide",
  },
];

export const funCards = [
  { title: "汉兜", icon: "\ue604", iconColor: "#73c8c0", url: "/pages/HanDou/index" },
  { title: "宝可梦", iconImage: pokeballIcon, url: "/pages/Pokemon/index" },
  { title: "数独", icon: "\ue648", url: "/pages/Sudoku/index" },
];

export const aboutCard: Entry = { title: "关于", url: "/pages/About/index" };
