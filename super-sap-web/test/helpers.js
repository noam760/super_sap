'use strict';
const http = require('node:http');
const { once } = require('node:events');

async function startServer(app) {
  const server = http.createServer(app);
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const { port } = server.address();
  return {
    url: `http://127.0.0.1:${port}`,
    close: () => new Promise((resolve) => server.close(resolve)),
  };
}

function cookieFrom(res, name = 'sap_token') {
  const list = typeof res.headers.getSetCookie === 'function'
    ? res.headers.getSetCookie()
    : [res.headers.get('set-cookie')].filter(Boolean);
  for (const raw of list) {
    const first = raw.split(';')[0];
    const at = first.indexOf('=');
    if (at > 0 && first.slice(0, at).trim() === name) return { raw, value: first.slice(at + 1).trim() };
  }
  return null;
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitFor(fn, { tries = 200, delay = 5 } = {}) {
  for (let i = 0; i < tries; i++) {
    const value = await fn();
    if (value) return value;
    await sleep(delay);
  }
  throw new Error('waitFor timed out');
}

function jsonResponse(data, { status = 200, headers = {} } = {}) {
  return new Response(typeof data === 'string' ? data : JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', ...headers },
  });
}

function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => { resolve = res; reject = rej; });
  return { promise, resolve, reject };
}

module.exports = { startServer, cookieFrom, sleep, waitFor, jsonResponse, deferred };
