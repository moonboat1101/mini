import { AdCustom, View, Text, Image } from "@tarojs/components";
import Taro from "@tarojs/taro";
import { useState } from "react";
import { usePageShare } from "../../hooks/usePageShare";
import pokeballIcon from "../../assets/icons/pokeball.svg";

import styles from "./index.module.less";

const REPO_URL = "https://github.com/moonboat1101/moonboat-mini";
const PROFILE_SMALL = "/assets/profile_small.jpg";
const SCRIPT_RECORD_HERO =
  "https://img.remit.ee/api/file/BQACAgUAAyEGAASHRsPbAAEaEnhqkZt-maeNLw-MbRC7GTcieiemvwACMSEAAmiKkVQEP-RhE-beCz0E.png";
const CARD_EXCHANGE_HERO = "https://img.remit.ee/i/fXkpgnbr7xe2";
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
  const cards = [
    {
      title: "月谕圣牌",
      subtitle: "· 交换市场\n· 稀有度排行\n· 角色关联",
      heroImage: CARD_EXCHANGE_HERO,
      url: "/pages/CardExchangeMarket/index",
    },
    {
      title: "抽卡记录",
      subtitle: "· 统计\n· 分析\n· 本地缓存",
      backgroundImage: "https://img.remit.ee/i/MxBq85H4jHql",
      url: "/pages/Genshin/index",
    },
    {
      title: "剧本杀",
      subtitle: "· 推理还原本测评\n· 个人打本记录\n· 好本安利",
      backgroundImage: SCRIPT_RECORD_HERO,
      url: "/pages/ScriptRecord/index",
    },
    {
      title: "汉兜",
      icon: "\ue604",
      url: "/pages/HanDou/index",
    },
    {
      title: "宝可梦",
      iconImage: pokeballIcon,
      url: "/pages/Pokemon/index",
    },
    {
      title: "数独",
      icon: "\ue648",
      url: "/pages/Sudoku/index",
    },
    {
      title: "关于",
      url: "/pages/About/index",
    },
  ];
  const cricket = { title: "原神斗蛐蛐", subtitle: "每日一场 · 竞猜胜方", heroImage: "https://img.remit.ee/i/VAagzcyXdWkK", url: "/pages/Cricket/index" };
  const shizhiCard = { title: "拾枝", backgroundImage: "https://img.remit.ee/i/sTAGE825dYCV", subtitle: "· 集原神卡\n· 集原魔卡", url: "/pages/Shizhi/index" };
  const primaryCards = [shizhiCard, cards[1]];
  const funCards = cards.slice(3, 6);
  const aboutCard = cards[6];

  const handleCardClick = (i: { url: string }) => {
    Taro.navigateTo({
      url: i.url,
    });
  };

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

  const renderCard = (
    i: (typeof cards)[number] | typeof shizhiCard,
    variant: "primary" | "wide",
  ) => {
    const backgroundImage = "backgroundImage" in i ? i.backgroundImage : "";
    const heroImage = "heroImage" in i ? i.heroImage : "";
    return <View
      key={i.title}
      className={`${styles.card} ${
        variant === "primary"
          ? styles.primaryCard
          : styles.wideCard
      } ${backgroundImage ? styles.fixedBackgroundCard : ""}`}
      onClick={() => handleCardClick(i)}
    >
      <>
        {backgroundImage ? <>
          <Image className={styles.featureBackground} src={backgroundImage} mode="aspectFill" />
          {variant === "wide" ? <View className={styles.featureBackdrop} /> : null}
        </> : heroImage ? <><Image
          className={`${styles.featureArtwork} ${styles.cardExchangeFeatureArtwork}`}
          src={heroImage}
          mode="aspectFill"
        /><View className={`${styles.featureBackdrop} ${styles.cardExchangeBackdrop}`} /></> : null}
        <View className={styles.featureCopy}>
          <Text className={styles.cardTitle}>{i.title}</Text>
          <Text className={styles.featureHint}>{"subtitle" in i ? i.subtitle : ""}</Text>
        </View>
      </>
    </View>;
  };

  const renderFunCard = (i: (typeof cards)[number]) => {
    const icon = "icon" in i ? i.icon : "";
    const iconImage = "iconImage" in i ? i.iconImage : "";

    return <View
      key={i.title}
      className={styles.funEntry}
      onClick={() => handleCardClick(i)}
    >
      <View className={styles.funIconWrap}>
        {iconImage ? <Image className={styles.funIconImage} src={iconImage} mode="aspectFit" /> : <Text className={`iconfont ${styles.funIcon} ${i.title === "汉兜" ? styles.funHandouIcon : ""}`}>{icon}</Text>}
      </View>
      <View className={styles.funEntryCopy}>
        <Text className={styles.funEntryTitle}>{i.title}</Text>
        <View className={styles.funEntryArrow} />
      </View>
    </View>;
  };

  const renderAboutCard = (i: (typeof cards)[number]) => (
    <View
      className={styles.aboutBanner}
      onClick={() => handleCardClick(i)}
    >
      <View className={styles.aboutBannerIcon}><Text>i</Text></View>
      <Text className={styles.aboutBannerTitle}>关于</Text>
    </View>
  );

  const renderHomeContent = () => (
    <>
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
        <View className={`${styles.cardList} ${styles.wideCardList}`}>
          {renderCard(cards[0], "wide")}
        </View>
        <View className={`${styles.cardList} ${styles.wideCardList}`}>
          {renderCard(cricket, "wide")}
        </View>
        <View className={`${styles.cardList} ${styles.primaryCardList}`}>
          {primaryCards.map((card) => renderCard(card, "primary"))}
        </View>

        <View className={`${styles.cardList} ${styles.wideCardList}`}>
          {renderCard(cards[2], "wide")}
        </View>

        <View className={styles.funHub}>
          <Text className={styles.funHubTitle}>轻松一刻</Text>
          <View className={styles.funEntryList}>
            {funCards.map((card) => renderFunCard(card))}
          </View>
        </View>

        {renderAboutCard(aboutCard)}
        {process.env.TARO_ENV === "weapp" && !adFailed ? (
          <View className={styles.bottomAd}>
            <AdCustom unitId="adunit-c1afd7f08e220e8c" onError={() => setAdFailed(true)} />
          </View>
        ) : null}
      </View>
    </>
  );

  return (
    <View className={styles.container}>
      {renderHomeContent()}
    </View>
  );
}

// 自定义分享 Hook 需要显式启用页面分享生命周期。
Index.enableShareAppMessage = true;
Index.enableShareTimeline = true;
