import fs from 'node:fs';
import crypto from 'node:crypto';
import { promisify } from 'node:util';
const derive = promisify(crypto.scrypt);
const cookieName = '__Host-dashboard_admin';
const appCookieName = '__Host-dashboard_app';
const maxAge = 400 * 24 * 60 * 60 * 1000; // Browser cookie limit; renewed on session checks.
const fingerprint = token => crypto.createHash('sha256').update(token).digest('hex');
const destinations = {
  tdarr: 'https://tdarr.carretey-tristan.dev/',
  maintainerr: 'https://maintainerr.carretey-tristan.dev/settings/main',
};

export function createAdminHandler({ getConfig, now = Date.now, loadSessions = () => [], saveSessions = () => {} } = {}) {
  let sessions = new Map(loadSessions());
  const attempts = new Map();
  const appTickets = new Map();
  const commit = next => { saveSessions([...next]); sessions = next; };
  let busy = false;
  function readCookie(req, name) {
    return (req.headers.cookie || '').split(';').map(v => v.trim())
      .find(v => v.startsWith(name + '='))?.slice(name.length + 1);
  }
  function session(req) {
    const token = readCookie(req, cookieName);
    if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
    const key = fingerprint(token);
    return sessions.has(key) ? key : null;
  }
  function appSignature(host, key) {
    const config = getConfig();
    return config?.hash && crypto.createHmac('sha256', config.hash)
      .update(`dashboard-app-v1:${host}:${key}`).digest('hex');
  }
  function appSession(req, host) {
    const cookie = readCookie(req, appCookieName);
    if (!cookie || !/^[a-f0-9]{64}\.[a-f0-9]{64}$/.test(cookie)) return false;
    const [key, signature] = cookie.split('.');
    const expected = sessions.has(key) && appSignature(host, key);
    return !!expected && crypto.timingSafeEqual(Buffer.from(signature, 'hex'), Buffer.from(expected, 'hex'));
  }
  const reply = (res, status, body) => {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
    res.end(JSON.stringify(body));
  };
  const handle = async function(req, res) {
    const route = req.url.split('?')[0];
    if (!route.startsWith('/api/admin/') && !route.startsWith('/admin/go/')) return false;
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Referrer-Policy', 'no-referrer');
    for (const [key, entry] of attempts) if (entry.until <= now()) attempts.delete(key);
    if (req.method === 'GET' && ['/api/admin/app-check', '/api/admin/app-login'].includes(route)) {
      const host = req.headers.host;
      if (!Object.values(destinations).some(target => new URL(target).host === host)) {
        reply(res, 403, { error: 'Application inconnue' }); return true;
      }
      if (route === '/api/admin/app-check') {
        res.writeHead(appSession(req, host) ? 204 : 403);
        res.end();
        return true;
      }
      const ticket = new URL(req.url, 'https://dashboard.invalid').searchParams.get('ticket');
      const entry = appTickets.get(ticket);
      if (!entry || entry.host !== host || entry.expires <= now() || !sessions.has(entry.key)) {
        reply(res, 403, { error: 'Rouvre le lien depuis le dashboard connecté.' }); return true;
      }
      const signature = appSignature(host, entry.key);
      if (!signature) { reply(res, 503, { error: 'Connexion indisponible' }); return true; }
      appTickets.delete(ticket);
      res.setHeader('Set-Cookie', `${appCookieName}=${entry.key}.${signature}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${maxAge / 1000}`);
      res.writeHead(302, { Location: entry.path });
      res.end();
      return true;
    }
    if (req.method === 'GET' && route === '/api/admin/session') {
      const authenticated = !!session(req);
      if (authenticated) {
        const token = req.headers.cookie.split(';').map(v => v.trim()).find(v => v.startsWith(cookieName + '=')).slice(cookieName.length + 1);
        res.setHeader('Set-Cookie', `${cookieName}=${token}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${maxAge / 1000}`);
      }
      reply(res, 200, { authenticated }); return true;
    }
    if (req.method === 'GET' && route.startsWith('/admin/go/')) {
      const key = session(req);
      if (!key) { reply(res, 401, { error: 'Connexion administrateur requise' }); return true; }
      const target = destinations[route.slice('/admin/go/'.length)];
      if (!target) reply(res, 404, { error: 'Lien inconnu' });
      else {
        for (const [ticket, entry] of appTickets) if (entry.expires <= now()) appTickets.delete(ticket);
        const url = new URL(target);
        const ticket = crypto.randomBytes(32).toString('hex');
        appTickets.set(ticket, { host: url.host, path: url.pathname, key, expires: now() + 30000 });
        res.writeHead(302, { Location: `${url.origin}/__dashboard_login?ticket=${ticket}` });
        res.end();
      }
      return true;
    }
    if (req.method !== 'POST' || !['/api/admin/login', '/api/admin/logout'].includes(route)) {
      reply(res, 404, { error: 'Route inconnue' }); return true;
    }
    const config = getConfig();
    if (!config || req.headers.origin !== config.origin || !req.headers['content-type']?.startsWith('application/json')) {
      reply(res, config ? 403 : 503, { error: config ? 'Requête refusée' : 'Connexion administrateur non configurée' }); return true;
    }
    if (route === '/api/admin/logout') {
      try { const next = new Map(sessions); next.delete(session(req)); commit(next); }
      catch { reply(res, 500, { error: 'Déconnexion impossible' }); return true; }
      res.setHeader('Set-Cookie', `${cookieName}=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0`);
      reply(res, 200, { authenticated: false }); return true;
    }
    // NPM is the peer: a shared limit is intentional for this single-owner login.
    const ip = req.socket.remoteAddress;
    const entry = attempts.get(ip) || { count: 0, until: now() + 15 * 60 * 1000 };
    if (entry.count >= 5 || busy) { reply(res, 429, { error: 'Trop de tentatives. Réessaie dans 15 minutes.' }); return true; }
    entry.count++; attempts.set(ip, entry); busy = true;
    try {
      let body = '';
      for await (const chunk of req) {
        body += chunk;
        if (Buffer.byteLength(body) > 2048) { reply(res, 413, { error: 'Requête trop volumineuse' }); return true; }
      }
      let input;
      try { input = JSON.parse(body); } catch { reply(res, 400, { error: 'Requête invalide' }); return true; }
      const password = typeof input.password === 'string' ? input.password : '';
      const actual = await derive(password, config.salt, 64);
      const expected = Buffer.from(config.hash, 'hex');
      if (!password || expected.length !== actual.length || !crypto.timingSafeEqual(actual, expected)) {
        reply(res, 401, { error: 'Mot de passe incorrect' }); return true;
      }
      attempts.delete(ip);
      const next = new Map(sessions);
      next.delete(session(req));
      const token = crypto.randomBytes(32).toString('hex');
      next.set(fingerprint(token), now());
      commit(next);
      res.setHeader('Set-Cookie', `${cookieName}=${token}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${maxAge / 1000}`);
      reply(res, 200, { authenticated: true });
    } catch { reply(res, 500, { error: 'Connexion impossible' }); }
    finally { busy = false; }
    return true;
  };
  handle.isAuthenticated = req => !!session(req);
  return handle;
}

const stateDir = new URL('./admin-state/', import.meta.url);
const stateFile = new URL('sessions.json', stateDir);
export const handleAdminRequest = createAdminHandler({
  loadSessions() {
    try { return JSON.parse(fs.readFileSync(stateFile, 'utf8')); }
    catch (error) { if (error.code === 'ENOENT') return []; throw error; }
  },
  saveSessions(entries) {
    fs.mkdirSync(stateDir, { recursive: true, mode: 0o700 });
    const temp = new URL('sessions.tmp', stateDir);
    fs.writeFileSync(temp, JSON.stringify(entries), { mode: 0o600 });
    fs.renameSync(temp, stateFile);
  }, getConfig() {
  try { return JSON.parse(fs.readFileSync(new URL('./admin-auth.json', import.meta.url), 'utf8')); }
  catch { return null; }
} });
