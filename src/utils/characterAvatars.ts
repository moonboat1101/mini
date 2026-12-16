import catalog from "../constants/genshinCharacters.json";

const rolesByName = new Map(
  catalog.filter(card => !card.id.startsWith("2")).map(card => [card.name, card] as const),
);

export function getCharacterAvatar(name: string): string {
  const role = rolesByName.get(name);
  if (!role?.englishName) return role?.artwork || "";
  return `https://ys.appfeng.com/ui/avatar/UI_AvatarIcon_${role.englishName}.webp`;
}

export function getCharacterArtwork(name: string): string {
  return rolesByName.get(name)?.artwork || "";
}
