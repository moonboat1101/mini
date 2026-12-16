import { AdCustom, Button, Image, Text, View } from "@tarojs/components";
import { useState } from "react";
import catalog from "../../constants/genshinCatalog.json";
import { getCharacterAvatar } from "../../utils/characterAvatars";
import { cardCatalog } from "../CardExchangeMarket/mockData";
import { cardCharacterAssociations, ElementId, elements } from "./data";
import { getDefaultMonthlyElements } from "./monthlyElements";
import marketStyles from "../CardExchangeMarket/index.module.less";
import styles from "./index.module.less";

// 用于查找头像和排序，页面仍显示 Sheet1 中的原始角色名。
const avatarNames: Record<string, string> = { "干织": "千织", "少女": "哥伦比娅", "枫原万叶": "万叶" };

// 复用角色表的星级与登场顺序，仅排序副本，保留关联表中的原始名称和全部条目。
const characterOrder = new Map<string, { rarity: number; order: number }>();
catalog.forEach((role, order) => {
  if (role.id.startsWith("2")) return;
  characterOrder.set(role.name, { rarity: role.rarity === "purple" ? 4 : 5, order });
});

function sortCharactersByRarityAndRecency(names: string[]): string[] {
  return [...names].sort((left, right) => {
    if (left === "空/荧" || right === "空/荧") return left === right ? 0 : left === "空/荧" ? -1 : 1;
    const a = characterOrder.get(avatarNames[left] || left);
    const b = characterOrder.get(avatarNames[right] || right);
    // 未收录角色仍保留，稳定地排在已知角色之后。
    if (!a || !b) return a ? -1 : b ? 1 : 0;
    return b.rarity - a.rarity || b.order - a.order;
  });
}

function ElementIcon({ element }: { element: typeof elements[number] }) {
  return <Text className={`iconfont ${styles.elementIcon}`} style={{ color: element.color }}>{element.icon}</Text>;
}

function CharacterAvatar({ name }: { name: string }) {
  const [failed, setFailed] = useState(false);
  const image = getCharacterAvatar(avatarNames[name] || name);
  return <View className={styles.character} aria-label={name}>
    {image && !failed ? <Image className={styles.avatar} src={image} mode="aspectFit" onError={() => setFailed(true)} /> : <View className={styles.avatarFallback}>{name.slice(0, 1)}</View>}
  </View>;
}

export default function CardCharacterAssociation() {
  const [adFailed, setAdFailed] = useState(false);
  const [selected, setSelected] = useState<ElementId[]>(() => getDefaultMonthlyElements());
  const visibleElements = elements.filter((element) => selected.includes(element.id));
  const toggle = (id: ElementId) => setSelected((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  return <View className={marketStyles.marketRoot}>
    <View className={`${marketStyles.notice} ${marketStyles.friendly}`}><Text className={marketStyles.noticeIcon}>✦</Text><Text className={marketStyles.noticeText}>出战角色可能影响卡牌产出，数据仅供参考</Text></View>
    <View className={styles.filterBar}>
      <View className={styles.filters}>{elements.map((element) => <Button key={element.id} aria-label={`${element.name}元素${selected.includes(element.id) ? "，已选中" : "，未选中"}`} className={`${styles.elementButton} ${selected.includes(element.id) ? styles.elementSelected : ""}`} style={selected.includes(element.id) ? { backgroundColor: element.background } : undefined} onClick={() => toggle(element.id)}>
        <ElementIcon element={element} />
      </Button>)}</View>
      <Button className={marketStyles.resetButton} onClick={() => setSelected(getDefaultMonthlyElements())}>重置</Button>
    </View>
    <View className={styles.list}>{visibleElements.length ? cardCatalog.map((card) => <View key={card.id} className={styles.cardBox}>
      <View className={styles.cardArtwork}>
        <Image className={styles.cardImage} src={card.image} mode="aspectFill" />
        <Text className={styles.cardName}>{card.name}</Text>
      </View>
      <View className={styles.rows}>{visibleElements.map((element) => {
        const names = sortCharactersByRarityAndRecency(cardCharacterAssociations[card.id][element.id]);
        return <View key={element.id} className={styles.elementRow} style={{ backgroundColor: element.background }}>
          <ElementIcon element={element} />
          <View className={styles.characters}>{names.map((name) => <CharacterAvatar key={name} name={name} />)}</View>
        </View>;
      })}</View>
    </View>) : <View className={marketStyles.emptyState}>请选择要展示的元素</View>}</View>
    {process.env.TARO_ENV === "weapp" && !adFailed ? (
      <View className={styles.bottomAd}>
        <AdCustom unitId="adunit-068666702b10bc4d" onError={() => setAdFailed(true)} />
      </View>
    ) : null}
  </View>;
}
