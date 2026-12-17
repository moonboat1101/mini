import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import type { Plugin } from "vite";
import type catalogData from "../src/constants/genshinCharacters.json";

function writeCatalog(service: string, rows: object[]) {
  const file = resolve(__dirname, "../cloudfunctions", service, "catalog.json");
  const json = JSON.stringify(rows, null, 2) + "\n";
  if (existsSync(file) && readFileSync(file, "utf8").replace(/\r\n/g, "\n") === json) return;
  writeFileSync(file, json);
}

export function syncCatalog(): Plugin {
  const source = resolve(__dirname, "../src/constants/genshinCharacters.json");
  return {
    name: "sync-cloud-catalogs",
    buildStart() {
      this.addWatchFile(source);
      const catalog: typeof catalogData = JSON.parse(readFileSync(source, "utf8"));
      if (!catalog.length || new Set(catalog.map(card => card.id)).size !== catalog.length) {
        throw new Error("卡表为空或存在重复 ID");
      }
      for (const { id, name, rarity } of catalog) {
        if (typeof id !== "string" || !id || !name || !["rainbow", "gold", "purple"].includes(rarity)) {
          throw new Error(`卡牌配置无效：${id}`);
        }
      }
      const cards = catalog.map(({ id, rarity }) => ({ id, rarity }));
      const fighters = catalog.map(({ id, name, artwork }) => {
        const type = id.startsWith("2") ? "monster" : "character";
        return { id: type + ":" + id, type, sourceId: id, name, avatarKey: type === "monster" ? artwork || name : name };
      });
      writeCatalog("genshinCollection", cards);
      writeCatalog("genshinPrediction", fighters);
      console.log(`[catalog] 已同步拾枝和斗蛐蛐卡表，共 ${cards.length} 条`);
    },
  };
}
