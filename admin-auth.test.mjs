import test from 'node:test';
import assert from 'node:assert/strict';
import { scryptSync } from 'node:crypto';
import { Readable } from 'node:stream';
import { createAdminHandler } from './admin-auth.mjs';

const origin = 'https://home.example.test';
const config = { origin, salt: 'test-salt', hash: scryptSync('test-password', 'test-salt', 64).toString('hex') };
function request(handle, url, { password, cookie, method = 'GET', requestOrigin = origin, host } = {}) {
  const req = Readable.from(password === undefined ? [] : [JSON.stringify({ password })]);
  Object.assign(req, { url, method, headers: { origin: requestOrigin, 'content-type': 'application/json', cookie, host }, socket: { remoteAddress: '127.0.0.1' } });
  const res = { headers: {}, setHeader(k,v) { this.headers[k] = v; }, writeHead(status, headers) { this.status = status; Object.assign(this.headers, headers); }, end(body) { this.body = body; } };
  return handle(req,res).then(() => res);
}
test('private redirects require a valid session; cookie is secure; logout revokes it', async () => {
  const handle = createAdminHandler({ getConfig: () => config });
  assert.equal((await request(handle, '/admin/go/tdarr')).status, 401);
  assert.equal((await request(handle, '/admin/go/tdarr', { cookie: '__Host-dashboard_admin=forged' })).status, 401);
  const login = await request(handle, '/api/admin/login', { method: 'POST', password: 'test-password' });
  assert.equal(login.status, 200);
  assert.match(login.headers['Set-Cookie'], /HttpOnly; Secure; SameSite=Strict/);
  const cookie = login.headers['Set-Cookie'].split(';')[0];
  const go = await request(handle, '/admin/go/maintainerr', { cookie });
  assert.equal(go.status, 302); assert.equal(new URL(go.headers.Location).username, '');
  assert.equal((await request(handle, '/admin/go/https://evil.test', { cookie })).status, 404);
  await request(handle, '/api/admin/logout', { method: 'POST', cookie });
  assert.equal((await request(handle, '/admin/go/tdarr', { cookie })).status, 401);
});
test('login rejects cross-origin requests and wrong passwords; throttles attempts', async () => {
  const handle = createAdminHandler({ getConfig: () => config });
  assert.equal((await request(handle, '/api/admin/login', { method: 'POST', password: 'test-password', requestOrigin: 'https://evil.test' })).status, 403);
  for (let i=0;i<5;i++) assert.equal((await request(handle, '/api/admin/login', { method: 'POST', password: 'wrong' })).status, 401);
  assert.equal((await request(handle, '/api/admin/login', { method: 'POST', password: 'test-password' })).status, 429);
});
test('sessions do not expire and unconfigured login fails closed', async () => {
  let time = Date.now();
  const handle = createAdminHandler({ getConfig: () => config, now: () => time });
  const login = await request(handle, '/api/admin/login', { method: 'POST', password: 'test-password' });
  const cookie = login.headers['Set-Cookie'].split(';')[0];
  time += 10 * 365 * 86400000;
  assert.equal((await request(handle, '/admin/go/tdarr', { cookie })).status, 302);
  const empty = createAdminHandler({ getConfig: () => null });
  assert.equal((await request(empty, '/api/admin/login', { method: 'POST', password: 'anything' })).status, 503);
});

test('hashed sessions survive restart and logout revocation persists', async () => {
  let stored = [];
  const options = { getConfig: () => config, loadSessions: () => stored, saveSessions: data => { stored = data; } };
  const first = createAdminHandler(options);
  const login = await request(first, '/api/admin/login', { method: 'POST', password: 'test-password' });
  const cookie = login.headers['Set-Cookie'].split(';')[0];
  assert.ok(!JSON.stringify(stored).includes(cookie.split('=')[1]));
  const restarted = createAdminHandler(options);
  assert.equal((await request(restarted, '/admin/go/tdarr', { cookie })).status, 302);
  await request(restarted, '/api/admin/logout', { method: 'POST', cookie });
  const final = createAdminHandler(options);
  assert.equal((await request(final, '/admin/go/tdarr', { cookie })).status, 401);
});

test('application tickets are single use and bound to their host and dashboard session', async () => {
  let time = Date.now();
  const handle = createAdminHandler({ getConfig: () => config, now: () => time });
  const login = await request(handle, '/api/admin/login', { method: 'POST', password: 'test-password' });
  const cookie = login.headers['Set-Cookie'].split(';')[0];
  const go = await request(handle, '/admin/go/maintainerr', { cookie });
  const url = new URL(go.headers.Location);
  const route = '/api/admin/app-login' + url.search;
  const host = url.host;
  const otherHost = 'tdarr.carretey-tristan.dev';
  assert.equal((await request(handle, route, { host: otherHost })).status, 403);
  const appLogin = await request(handle, route, { host });
  assert.equal(appLogin.headers.Location, '/settings/main');
  const appCookie = appLogin.headers['Set-Cookie'].split(';')[0];
  assert.equal((await request(handle, route, { host })).status, 403);
  assert.equal((await request(handle, '/api/admin/app-check', { host, cookie: appCookie })).status, 204);
  assert.equal((await request(handle, '/api/admin/app-check', { host: otherHost, cookie: appCookie })).status, 403);
  const expired = new URL((await request(handle, '/admin/go/maintainerr', { cookie })).headers.Location);
  time += 30001;
  assert.equal((await request(handle, '/api/admin/app-login' + expired.search, { host })).status, 403);
  await request(handle, '/api/admin/logout', { method: 'POST', cookie });
  assert.equal((await request(handle, '/api/admin/app-check', { host, cookie: appCookie })).status, 403);
});
