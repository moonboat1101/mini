const fs = require('node:fs');
const path = require('node:path');
const catalog = require('../src/pages/Shizhi/catalog.json');

// 云函数单独部署，构建时从共享图鉴生成所需的对战名单。
const fighters = catalog.filter(c => ['rainbow', 'gold', 'purple'].includes(c.rarity) || c.id.startsWith('2'))
  .map(({ id, name, artwork }) => {
    const type = id.startsWith('2') ? 'monster' : 'character';
    return { id: type + ':' + id, type, sourceId: id, name, avatarKey: artwork || name };
  });
const target = path.join(__dirname, '../cloudfunctions/cricket/catalog.json');
const content = JSON.stringify(fighters, null, 2) + '\n';
if (!fs.existsSync(target) || fs.readFileSync(target, 'utf8') !== content) {
  fs.writeFileSync(target, content);
}
