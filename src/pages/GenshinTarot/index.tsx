import { View } from "@tarojs/components";
import Taro, { usePullDownRefresh } from "@tarojs/taro";
import { useRef, useState } from "react";
import SlidingNavigation from "../../components/SlidingNavigation";
import Market, { type RefreshMarket } from "./Market";
import Mine from "./Mine";
import RarityRanking from "./RarityRanking";
import CharacterAssociation from "./CharacterAssociation";
import styles from "./index.module.less";

type MarketTab = "market" | "ranking" | "mine" | "association";

export default function GenshinTarot() {
  const [activeTab, setActiveTab] = useState<MarketTab>("market");
  const refreshMarket = useRef<RefreshMarket>(null);
  const refreshing = useRef(false);
  usePullDownRefresh(async () => {
    if (refreshing.current) return;
    refreshing.current = true;
    try {
      if (activeTab === "market") await refreshMarket.current?.();
    } finally {
      refreshing.current = false;
      Taro.stopPullDownRefresh();
    }
  });
  const switchTab = (tab: MarketTab) => {
    if (tab === activeTab) return;

    // 各个面板共用页面滚动容器，切换前归位以免沿用市场列表的触底位置。
    Taro.pageScrollTo({
      scrollTop: 0,
      duration: 0,
    });
    setActiveTab(tab);
  };

  return (
    <View className={styles.exchangeHub}>
      <View className={styles.panelStage} key={activeTab}>
        {activeTab === "market" ? <Market refreshRef={refreshMarket} /> : null}
        {activeTab === "ranking" ? <RarityRanking /> : null}
        {activeTab === "mine" ? <Mine /> : null}
        {activeTab === "association" ? <CharacterAssociation /> : null}
      </View>
      <SlidingNavigation
        className={styles.marketActions}
        value={activeTab}
        items={[
          { value: "market", label: "交换市场" },
          { value: "mine", label: "我的圣牌" },
          { value: "ranking", label: "稀有排行" },
          { value: "association", label: "角色关联" },
        ]}
        onChange={(value) => switchTab(value as MarketTab)}
      />
    </View>
  );
}

// 自定义分享 Hook 需要显式启用页面分享生命周期。
GenshinTarot.enableShareAppMessage = true;
GenshinTarot.enableShareTimeline = true;
