'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { randomToken, encrypt, decrypt } = require('../lib/crypto');

test('randomToken returns unique 256-bit hex tokens', () => {
  const a = randomToken();
  const b = randomToken();
  assert.match(a, /^[0-9a-f]{64}$/);
  assert.notEqual(a, b);
});

test('encrypt/decrypt round-trips cookies and Hebrew text', () => {
  const secret = 'correct horse battery staple';
  const text = 'SAP_SESSION=abc123; MYSAPSSO2=טקסט-עם-עברית; path=/';
  const payload = encrypt(text, secret);
  assert.match(payload, /^[A-Za-z0-9+/=]+\.[A-Za-z0-9+/=]+\.[A-Za-z0-9+/=]*$/);
  assert.ok(!payload.includes('MYSAPSSO2'));
  assert.equal(decrypt(payload, secret), text);
});

test('encrypting the same text twice gives different ciphertexts', () => {
  const a = encrypt('same', 'secret');
  const b = encrypt('same', 'secret');
  assert.notEqual(a, b);
  assert.equal(decrypt(a, 'secret'), 'same');
  assert.equal(decrypt(b, 'secret'), 'same');
});

test('wrong secret or tampered payload fails to decrypt', () => {
  const payload = encrypt('SAP_SESSION=abc', 'secret');
  assert.throws(() => decrypt(payload, 'other-secret'));
  const [iv, tag, enc] = payload.split('.');
  const flip = (s) => (s[0] === 'A' ? 'B' : 'A') + s.slice(1);
  assert.throws(() => decrypt([flip(iv), tag, enc].join('.'), 'secret'));
  assert.throws(() => decrypt([iv, flip(tag), enc].join('.'), 'secret'));
  assert.throws(() => decrypt([iv, tag, enc ? flip(enc) : 'AAAA'].join('.'), 'secret'));
  assert.throws(() => decrypt('not-a-payload', 'secret'));
});
