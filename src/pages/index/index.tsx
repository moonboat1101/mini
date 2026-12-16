import { AdCustom, View, Text, Image } from "@tarojs/components";
import Taro from "@tarojs/taro";
import { useState } from "react";
import { usePageShare } from "../../hooks/usePageShare";
import { aboutCard, featureCards, funCards } from "./cards";

import styles from "./index.module.less";

const REPO_URL = "https://github.com/moonboat1101/mini";
const PROFILE_SMALL = "/assets/profile_small.jpg";

export default function Index() {
  const [adFailed, setAdFailed] = useState(false);
  const systemInfo = Taro.getSystemInfoSync();
  const menuButton = process.env.TARO_ENV === "weapp" ? Taro.getMenuButtonBoundingClientRect() : null;
  const navTop = menuButton?.top || systemInfo.statusBarHeight || 0;
  const navHeight = menuButton?.height || 32;
  const headerHeight = navTop + navHeight + (navTop - (systemInfo.statusBarHeight || 0));
  usePageShare({
    title: "月舟",
    path: "/pages/index/index",
  });
  const navigate = (url: string) => Taro.navigateTo({ url });

  const handleLogoClick = () => {
    Taro.setClipboardData({
      data: REPO_URL,
      success: () => {
        Taro.showToast({
          title: "已复制 GitHub 链接",
          icon: "success",
        });
      },
    });
  };

  return (
    <View className={styles.container}>
      <View className={styles.header} style={{ height: `${headerHeight}px`, paddingTop: `${navTop}px`, paddingBottom: `${headerHeight - navTop - navHeight}px` }}>
        <View
          className={styles.logoButton}
          onClick={handleLogoClick}
        >
          <Image src={PROFILE_SMALL} className={styles.avatar} />
          <Text className={styles.brandCn}>月舟</Text>
        </View>
      </View>

      <View className={styles.cardSections} style={{ paddingTop: `${headerHeight + 16}px` }}>
        <View className={styles.cardList}>
          {featureCards.map(card => (
            <View
              key={card.url}
              className={`${styles.card} ${card.layout === "wide" ? styles.wideCard : styles.halfCard}`}
              onClick={() => navigate(card.url)}
            >
              <Image className={styles.featureBackground} src={card.backgroundImage} mode="aspectFill" />
              <View className={styles.featureCopy}>
                <Text className={styles.cardTitle}>{card.title}</Text>
                <Text className={styles.featureHint}>{card.subtitle}</Text>
              </View>
            </View>
          ))}
        </View>

        {process.env.TARO_ENV === "weapp" && !adFailed ? (
          <View className={styles.homeAd}>
            <AdCustom unitId="adunit-c1afd7f08e220e8c" onError={() => setAdFailed(true)} />
          </View>
        ) : null}

        <View className={styles.funHub}>
          <Text className={styles.funHubTitle}>轻松一刻</Text>
          <View className={styles.funEntryList}>
            {funCards.map(card => (
              <View key={card.url} className={styles.funEntry} onClick={() => navigate(card.url)}>
                <View className={styles.funIconWrap}>
                  {card.iconImage ? (
                    <Image className={styles.funIconImage} src={card.iconImage} mode="aspectFit" />
                  ) : (
                    <Text className={`iconfont ${styles.funIcon}`} style={{ color: card.iconColor }}>{card.icon}</Text>
                  )}
                </View>
                <View className={styles.funEntryCopy}>
                  <Text className={styles.funEntryTitle}>{card.title}</Text>
                  <View className={styles.funEntryArrow} />
                </View>
              </View>
            ))}
          </View>
        </View>

        <View className={styles.aboutBanner} onClick={() => navigate(aboutCard.url)}>
          <View className={styles.aboutBannerIcon}><Text>i</Text></View>
          <Text className={styles.aboutBannerTitle}>{aboutCard.title}</Text>
        </View>
      </View>
    </View>
  );
}

// 自定义分享 Hook 需要显式启用页面分享生命周期。
Index.enableShareAppMessage = true;
Index.enableShareTimeline = true;
