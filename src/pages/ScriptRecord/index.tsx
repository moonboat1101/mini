import { View, Text, Image } from "@tarojs/components";
import Taro from "@tarojs/taro";
import { useEffect, useLayoutEffect, useState } from "react";
import {
  PLAYER_PIC,
  scriptGames,
  wishlist,
  type ScriptGame,
  type WishlistGame,
} from "./constants";
import { usePageShare } from "../../hooks/usePageShare";

import styles from "./index.module.less";
import SlidingNavigation from "../../components/SlidingNavigation";

const DM_VALUE_ID = "script-record-dm-value";
const DM_PROBE_ID = "script-record-dm-probe";

type AvatarPlayer = {
  id: string;
  src: string;
};

function getPlayerAvatarSrc(player: string, picMap: Record<string, string>) {
  if (picMap[player]) return picMap[player];
  return /^https?:\/\//i.test(player) ? player : "";
}

function splitPlayersByAvatar(
  players: string[],
  picMap: Record<string, string>,
): { withPic: AvatarPlayer[]; withoutPic: string[] } {
  const withPic: AvatarPlayer[] = [];
  const withoutPic: string[] = [];
  const playerOrder = Object.keys(PLAYER_PIC);
  const orderedPlayers = [...players].sort((a, b) => {
    const aIndex = playerOrder.indexOf(a);
    const bIndex = playerOrder.indexOf(b);
    return (aIndex < 0 ? playerOrder.length : aIndex)
      - (bIndex < 0 ? playerOrder.length : bIndex);
  });
  for (const player of orderedPlayers) {
    const src = getPlayerAvatarSrc(player, picMap);
    if (src) withPic.push({ id: player, src });
    else withoutPic.push(player);
  }
  return { withPic, withoutPic };
}

function ModalPlayersRow({ players }: { players: string[] }) {
  const { withPic, withoutPic } = splitPlayersByAvatar(players, PLAYER_PIC);
  return (
    <View className={styles.modalPlayersRow}>
      {withPic.length ? (
        <View className={styles.modalPlayersAvatars}>
          {withPic.map((player, i) => (
            <View
              key={`${player.id}-${i}`}
              className={styles.modalPlayerAvatarWrap}
              style={{ zIndex: withPic.length - i }}
            >
              <Image
                className={styles.modalPlayerAvatarImg}
                src={player.src}
                mode="aspectFill"
              />
            </View>
          ))}
        </View>
      ) : null}
      {withoutPic.length ? (
        <Text className={styles.modalPlayersRest}>
          {withPic.length ? ", " : ""}
          {withoutPic.join(", ")}
        </Text>
      ) : null}
    </View>
  );
}

function CardPlayersRow({ players }: { players: string[] }) {
  const { withPic, withoutPic } = splitPlayersByAvatar(players, PLAYER_PIC);
  return (
    <View className={styles.cardPlayersRow}>
      {withPic.length ? (
        <View className={styles.cardPlayersAvatars}>
          {withPic.map((player, i) => (
            <View
              key={`${player.id}-${i}`}
              className={styles.cardPlayerAvatarWrap}
              style={{ zIndex: withPic.length - i }}
            >
              <Image
                className={styles.cardPlayerAvatarImg}
                src={player.src}
                mode="aspectFill"
              />
            </View>
          ))}
        </View>
      ) : null}
      {withoutPic.length ? (
        <Text className={styles.cardPlayersRest}>
          {withPic.length ? ", " : ""}
          {withoutPic.join(", ")}
        </Text>
      ) : null}
    </View>
  );
}

function Paragraphs({ text }: { text: string }) {
  return (
    <View>
      {text.trim().split(/\s*\n\s*/).map((paragraph, index) => (
        <Text className={styles.paragraph} key={index}>{paragraph}</Text>
      ))}
    </View>
  );
}

function PlotBox({ plot }: { plot: string }) {
  const [open, setOpen] = useState(false);
  return (
    <View className={styles.modalNoteBlock}>
      <View className={styles.modalSectionTitle}>
        <View className={styles.sectionTitleBar} />
        <Text>剧情</Text>
      </View>
      <View
        className={`${styles.plotToggle} ${open ? styles.plotOpen : ""}`}
        hoverClass="none"
        onClick={() => setOpen(value => !value)}
      >
        <View className={styles.plotPrompt}>
          <View className={styles.plotClip}>
            <View className={styles.plotBox}>
              <Text className={styles.plotHint}>点击查看剧透内容</Text>
            </View>
          </View>
        </View>
        <View className={styles.plotContent}>
          <View className={styles.plotClip}>
            <Paragraphs text={plot} />
          </View>
        </View>
      </View>
    </View>
  );
}

type FilterType = "time" | "rating" | "wishlist";
type ScriptListItem = ScriptGame | WishlistGame;

const byTime = [...scriptGames].sort((a, b) => {
  const [yearA, monthA] = a.time.split(".").map(Number);
  const [yearB, monthB] = b.time.split(".").map(Number);
  return yearB - yearA || monthB - monthA;
});
const byRating = [...byTime].sort((a, b) => b.score - a.score);
const lists = { time: byTime, rating: byRating, wishlist };


export default function ScriptRecord() {
  usePageShare({
    title: "剧本杀",
    path: "/pages/ScriptRecord/index",
    imageUrl: "https://img.remit.ee/api/file/BQACAgUAAyEGAASHRsPbAAEaEnhqkZt-maeNLw-MbRC7GTcieiemvwACMSEAAmiKkVQEP-RhE-beCz0E.png",
  });

  const [filterType, setFilterType] = useState<FilterType>("time");
  const [activeItem, setActiveItem] = useState<ScriptListItem | null>(null);
  const [coverPreviewOpen, setCoverPreviewOpen] = useState(false);
  const [dmFullWidth, setDmFullWidth] = useState<boolean | null>(null);
  const dmLayoutReady = !activeItem || !("time" in activeItem)
    || !activeItem.dm?.trim() || dmFullWidth !== null;

  useLayoutEffect(() => {
    if (!activeItem || !("time" in activeItem) || !activeItem.dm?.trim()) return;
    let cancelled = false;
    Taro.nextTick(() => {
      if (cancelled) return;
      const query = Taro.createSelectorQuery();
      query.select(`#${DM_VALUE_ID}`).boundingClientRect();
      query.select(`#${DM_PROBE_ID}`).boundingClientRect();
      query.exec((results) => {
        if (cancelled) return;
        const available = results?.[0] as { width?: number } | null;
        const natural = results?.[1] as { width?: number } | null;
        const needsFullWidth = available?.width == null || natural?.width == null
          || natural.width > available.width;
        setDmFullWidth(needsFullWidth);
      });
    });
    return () => { cancelled = true; };
  }, [activeItem]);

  useEffect(() => {
    if (!activeItem) return;
    if ((process.env.TARO_ENV as string) !== "h5") return;
    if (typeof document === "undefined") return;
    const html = document.documentElement;
    const body = document.body;
    const prevHtml = html.style.overflow;
    const prevBody = body.style.overflow;
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    return () => {
      html.style.overflow = prevHtml;
      body.style.overflow = prevBody;
    };
  }, [activeItem]);

  const visibleList: ScriptListItem[] = lists[filterType];

  const renderCardMeta = (item: ScriptListItem) => {
    if ("duration" in item) {
      return (
        <>
          {item.duration ? (
            <>
              <Text className={styles.playTime}>{Math.ceil(item.duration)}h</Text>
              <Text className={styles.metaDivider}>·</Text>
            </>
          ) : null}
          <Text className={styles.playTime}>{item.people ? `${item.people}人` : "人数待补充"}</Text>
        </>
      );
    }

    const meta = [item.time?.trim(), item.score ? String(item.score) : ""].filter(Boolean);
    if (!meta.length) return <Text className={styles.playTime}>信息待补充</Text>;
    return (
      <>
        {meta.map((value, index) => (
          <View key={value} className={styles.cardHeaderRight}>
            {index ? <Text className={styles.metaDivider}>·</Text> : null}
            <Text className={styles.playTime}>{value}</Text>
          </View>
        ))}
      </>
    );
  };

  const renderModalMeta = (item: ScriptListItem) => {
    const meta = "duration" in item
      ? [
          { label: "人数", value: item.people ? `${item.people}人` : "" },
          { label: "时长", value: item.duration ? `${Math.ceil(item.duration)}h` : "待补充" },
          { label: "类型", value: item.genre?.trim() || "" },
        ]
      : [
          { label: "时间", value: item.time?.trim() || "" },
          { label: "角色", value: item.role?.trim() || "" },
          { label: "评分", value: item.score ? `${item.score}分` : "" },
          { label: "团队均分", value: item.teamScore != null ? `${item.teamScore}分` : "" },
          { label: "DM", value: item.dm?.trim() || "" },
        ];

    const visibleMeta = meta.filter(({ value }) => Boolean(value));

    if (!visibleMeta.length) return null;

    return (
      <View className={styles.modalMetaGrid}>
        {visibleMeta.map(({ label, value }) => (
          <View
            key={label}
            className={`${styles.modalMetaItem} ${
              label === "DM" && dmFullWidth
                ? styles.modalMetaItemFullWidth
                : ""
            }`}
          >
            <Text className={styles.modalMetaLabel}>{label}</Text>
            <Text
              id={label === "DM" ? DM_VALUE_ID : undefined}
              className={`${styles.modalMetaValue} ${label === "DM" ? styles.modalDmValue : ""}`}
            >{value}</Text>
            {label === "DM" ? (
              <Text id={DM_PROBE_ID} className={`${styles.modalMetaValue} ${styles.modalDmProbe}`}>{value}</Text>
            ) : null}
          </View>
        ))}
      </View>
    );
  };

  const renderScriptCard = (item: ScriptListItem) => (
    <View
      key={item.name}
      className={styles.card}
      onClick={() => {
        setDmFullWidth(null);
        setCoverPreviewOpen(false);
        setActiveItem(item);
      }}
    >
      {item.img ? <Image className={styles.cover} src={item.img} /> : <View className={styles.cover} />}

      <View className={styles.cardRight}>
        <View className={styles.cardHeaderRow}>
          <Text className={styles.cardTitle}>{item.name?.trim() || "未命名剧本"}</Text>
          <View className={styles.cardHeaderRight}>{renderCardMeta(item)}</View>
        </View>

        {"time" in item && item.players?.length ? (
          <CardPlayersRow players={item.players} />
        ) : null}

        <Text
          className={`${styles.description} ${
            "time" in item && item.players?.length
              ? styles.descriptionPreview
              : styles.descriptionPreviewFull
          }`}
        >
          {item.desc?.trim() || "暂无简介"}
        </Text>
      </View>
    </View>
  );

  return (
    <View className={styles.scriptRecord}>
      <View className={styles.cardList}>
        {visibleList.map((item) => renderScriptCard(item))}
      </View>

      <SlidingNavigation
        className={styles.bottomNavigation}
        value={filterType}
        items={[
          { value: "time", label: "按时间" },
          { value: "rating", label: "按评分" },
          { value: "wishlist", label: "愿望单" },
        ]}
        onChange={(value) => setFilterType(value as FilterType)}
      />

      {activeItem && (
        <View
          className={styles.modalMask}
          onClick={() => setActiveItem(null)}
        >
          <View className={styles.modalBackdrop} catchMove />
          <View
            className={`${styles.modalPanel} ${dmLayoutReady ? styles.modalPanelOpening : ""}`}
            onClick={(e) => e.stopPropagation()}
          >
            <View className={styles.modalHeader} catchMove>
              <View className={styles.modalTop}>
                {activeItem.img ? (
                  <Image className={styles.modalCover} src={activeItem.img} onClick={() => setCoverPreviewOpen(true)} />
                ) : <View className={styles.modalCover} />}
                <View className={styles.modalTopMeta}>
                  <Text className={styles.modalTitle}>{activeItem.name?.trim() || "未命名剧本"}</Text>
                  {"time" in activeItem && activeItem.players?.length ? (
                    <ModalPlayersRow players={activeItem.players} />
                  ) : null}
                  {renderModalMeta(activeItem)}
                </View>
              </View>
            </View>

            <View className={styles.modalBody}>
              <View className={styles.modalSectionTitle}><View className={styles.sectionTitleBar} /><Text>简介</Text></View>
              <Paragraphs text={activeItem.desc?.trim() || "暂无简介"} />

              {"time" in activeItem && activeItem.comment?.trim() ? (
                <View className={styles.modalNoteBlock}>
                  <View className={styles.modalSectionTitle}><View className={styles.sectionTitleBar} /><Text>备注</Text></View>
                  <Paragraphs text={activeItem.comment} />
                </View>
              ) : null}
              {"time" in activeItem && activeItem.plot?.trim() ? (
                <PlotBox plot={activeItem.plot} />
              ) : null}
            </View>
          </View>
        </View>
      )}
      {activeItem?.img && coverPreviewOpen && (
        <View
          className={styles.coverPreviewMask}
          catchMove
          onClick={(e) => {
            e.stopPropagation();
            setCoverPreviewOpen(false);
          }}
        >
          <Image
            className={styles.coverPreviewImage}
            src={activeItem.img}
            mode="aspectFit"
          />
        </View>
      )}
    </View>
  );
}

// 自定义分享 Hook 需要显式启用页面分享生命周期。
ScriptRecord.enableShareAppMessage = true;
ScriptRecord.enableShareTimeline = true;
