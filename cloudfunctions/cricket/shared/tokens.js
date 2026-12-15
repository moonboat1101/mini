const crypto = require('crypto');
const { check } = require('./core');

// Never expose the raw openid used for stable pagination.
function key() {
  const secret = process.env.CRICKET_SECRET;
  check(secret && secret.length >= 32, '服务密钥未配置');
  return crypto.createHash('sha256').update(secret).digest();
}
function seal(scope, value) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key(), iv);
  cipher.setAAD(Buffer.from(scope));
  const body = Buffer.concat([cipher.update(JSON.stringify(value)), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), body]).toString('base64');
}
function open(scope, token) {
  try {
    if (typeof token !== 'string' || token.length > 1024) return null;
    const data = Buffer.from(token, 'base64');
    const cipher = crypto.createDecipheriv('aes-256-gcm', key(), data.slice(0, 12));
    cipher.setAAD(Buffer.from(scope));
    cipher.setAuthTag(data.slice(12, 28));
    return JSON.parse(Buffer.concat([cipher.update(data.slice(28)), cipher.final()]).toString());
  } catch { return null; }
}
const adScope = id => 'cricket:adunit-bdd2ed836de17bce:' + id;
module.exports = { seal, open, adScope };
