const crypto = require('crypto');

function randomToken() {
  return crypto.randomBytes(32).toString('hex');
}

function keyOf(secret) {
  return crypto.createHash('sha256').update(String(secret)).digest(); // 32 bytes
}

// AES-256-GCM: iv.tag.ciphertext (base64 parts)
function encrypt(text, secret) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', keyOf(secret), iv);
  const enc = Buffer.concat([cipher.update(String(text), 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return [iv.toString('base64'), tag.toString('base64'), enc.toString('base64')].join('.');
}

function decrypt(payload, secret) {
  const parts = String(payload).split('.');
  if (parts.length !== 3) throw new Error('invalid payload');
  const [iv, tag, enc] = parts;
  const decipher = crypto.createDecipheriv('aes-256-gcm', keyOf(secret), Buffer.from(iv, 'base64'));
  decipher.setAuthTag(Buffer.from(tag, 'base64'));
  return Buffer.concat([decipher.update(Buffer.from(enc, 'base64')), decipher.final()]).toString('utf8');
}

module.exports = { randomToken, encrypt, decrypt };
