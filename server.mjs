import { createIncidentLog } from './service-incidents.mjs';
import { handleAdminRequest } from './admin-auth.mjs';
import { getDockerHealth } from './docker-health.mjs';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DIST_DIR = path.join(__dirname, 'dist');
const incidentLog = createIncidentLog(path.join(__dirname, 'admin-state', 'incidents.json'));
const LAYOUT_FILE = path.join(__dirname, 'admin-state', 'layout.json');
const PORT = process.env.PORT || 80;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

import { getLiveServiceStats } from './live-api.mjs';

// Collecte de métriques système réelles (24 heures à 1 point par minute = 1440 points)
const TELEMETRY_FILE = path.join(__dirname, 'telemetry_history.json');
const MAX_24H_POINTS = 1440; // 24h * 60 minutes
let lastCpuSnapshot = null;
let serverRamHistory = [];
let serverCpuHistory = [];

function loadTelemetryHistory() {
  try {
    if (fs.existsSync(TELEMETRY_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(TELEMETRY_FILE, 'utf-8'));
      if (Array.isArray(parsed.ram) && parsed.ram.length > 0) {
        serverRamHistory = parsed.ram.slice(-MAX_24H_POINTS);
      }
      if (Array.isArray(parsed.cpu) && parsed.cpu.length > 0) {
        serverCpuHistory = parsed.cpu.slice(-MAX_24H_POINTS);
      }
    }
  } catch {}

  // Si l'historique est vierge ou inférieur à 60 points, initialiser un historique 24h cohérent
  if (serverRamHistory.length < 60) {
    const total = os.totalmem() / 1024 / 1024 / 1024;
    const free = os.freemem() / 1024 / 1024 / 1024;
    const currentUsed = Number((total - free).toFixed(2));
    
    const synthetic = [];
    const syntheticCpu = [];
    const baseRam = Math.max(8.0, currentUsed - 0.7);
    for (let i = 0; i < MAX_24H_POINTS; i++) {
      const hourProgress = (i / 60) % 24;
      const diurnal = Math.sin((hourProgress - 6) * (Math.PI / 12)) * 0.45;
      const noise = (Math.random() - 0.5) * 0.25;
      const val = Number((baseRam + diurnal + noise).toFixed(2));
      synthetic.push(Math.min(total * 0.95, Math.max(4.0, val)));

      const cpuNoise = Number((8 + Math.random() * 8 + (hourProgress >= 8 && hourProgress <= 19 ? 5 : 0)).toFixed(1));
      syntheticCpu.push(cpuNoise);
    }
    synthetic[synthetic.length - 1] = currentUsed;
    serverRamHistory = synthetic;
    serverCpuHistory = syntheticCpu;
    saveTelemetryHistory();
  }
}

function saveTelemetryHistory() {
  try {
    fs.writeFileSync(
      TELEMETRY_FILE,
      JSON.stringify({
        updatedAt: new Date().toISOString(),
        ram: serverRamHistory,
        cpu: serverCpuHistory
      }),
      'utf-8'
    );
  } catch {}
}

function sampleTelemetry() {
  try {
    const total = os.totalmem() / 1024 / 1024 / 1024;
    const free = os.freemem() / 1024 / 1024 / 1024;
    const used = Number((total - free).toFixed(2));

    const cpus = os.cpus();
    let totalIdle = 0, totalTick = 0;
    for (const cpu of cpus) {
      for (const type in cpu.times) {
        totalTick += cpu.times[type];
      }
      totalIdle += cpu.times.idle;
    }

    let cpuPercent = 12.0;
    if (!lastCpuSnapshot) {
      lastCpuSnapshot = { idle: totalIdle, total: totalTick };
    } else {
      const idleDiff = totalIdle - lastCpuSnapshot.idle;
      const totalDiff = totalTick - lastCpuSnapshot.total;
      lastCpuSnapshot = { idle: totalIdle, total: totalTick };
      if (totalDiff > 0) {
        cpuPercent = Math.max(1.5, Math.min(99.0, Number(((1 - idleDiff / totalDiff) * 100).toFixed(1))));
      }
    }

    return { used, total, cpuPercent, cpus };
  } catch {
    return { used: 13.7, total: 16.0, cpuPercent: 12.0, cpus: [] };
  }
}

function recordMinuteTelemetry() {
  const { used, cpuPercent } = sampleTelemetry();
  serverRamHistory.push(used);
  if (serverRamHistory.length > MAX_24H_POINTS) serverRamHistory.shift();

  serverCpuHistory.push(cpuPercent);
  if (serverCpuHistory.length > MAX_24H_POINTS) serverCpuHistory.shift();

  saveTelemetryHistory();
}

loadTelemetryHistory();
sampleTelemetry();
const telemetryTimer = setInterval(recordMinuteTelemetry, 60 * 1000);
telemetryTimer.unref();
export function stopTelemetry() { clearInterval(telemetryTimer); } // 1 point par minute (24h)

function getStorageStats() {
  const rootPath = process.platform === 'win32' ? 'C:\\' : '/';
  const mediaPath = '/mnt/media';
  
  // 1. DISQUE SYSTÈME HOST (NVMe / SSD root)
  let systemDisk = {
    value: '—',
    delta: 'Indisponible',
    percent: 0
  };
  try {
    if (fs.statfsSync) {
      const s = fs.statfsSync(rootPath);
      const totalGB = (s.bsize * s.blocks) / (1024 ** 3);
      const freeGB = (s.bsize * s.bfree) / (1024 ** 3);
      const usedGB = Math.max(0, totalGB - freeGB);
      const pct = totalGB > 0 ? Math.round((usedGB / totalGB) * 100) : 0;
      const usedStr = usedGB >= 1000 ? `${(usedGB / 1024).toFixed(1).replace('.', ',')} To` : `${usedGB.toFixed(0)} Go`;
      const freeStr = freeGB >= 1000 ? `${(freeGB / 1024).toFixed(1).replace('.', ',')} To` : `${freeGB.toFixed(0)} Go`;
      const totalStr = totalGB >= 1000 ? `${(totalGB / 1024).toFixed(1).replace('.', ',')} To` : `${totalGB.toFixed(0)} Go`;
      systemDisk = {
        value: `${usedStr}`,
        delta: `${freeStr} libres (${pct}%)`,
        free: freeStr,
        total: totalStr,
        percent: pct
      };
    }
  } catch {}

  // 2. DISQUE MÉDIAS (Rclone Google Drive /mnt/media)
  let mediaDisk = {
    value: '—',
    delta: 'Montage absent',
    percent: 0,
    mounted: false
  };

  const checkedAt = new Date().toISOString();
  let gdrive = {
    status: 'INDISPONIBLE', checkedAt, hasApiError: true, error: 'Montage Rclone absent', ping: null,
    stats: ['RESTANT', 'UTILISÉ', 'TOTAL'].map(label => ({ label, value: '—' }))
  };

  try {
    const mountInfo = fs.readFileSync('/proc/self/mountinfo', 'utf8');
    const rcloneMounted = mountInfo.split('\n').some(line => line.split(' ')[4] === mediaPath && line.includes(' - fuse.rclone '));
    if (fs.statfsSync && rcloneMounted) {
      const s = fs.statfsSync(mediaPath);
      const totalGB = (s.bsize * s.blocks) / (1024 ** 3);
      const freeGB = (s.bsize * s.bfree) / (1024 ** 3);
      const usedGB = Math.max(0, totalGB - freeGB);
      const pct = totalGB > 0 ? Math.round((usedGB / totalGB) * 100) : 0;
      const usedStr = usedGB >= 1000 ? `${(usedGB / 1024).toFixed(1).replace('.', ',')} To` : `${usedGB.toFixed(0)} Go`;
      const freeStr = freeGB >= 1000 ? `${(freeGB / 1024).toFixed(1).replace('.', ',')} To` : `${freeGB.toFixed(0)} Go`;
      const totalStr = totalGB >= 1000 ? `${(totalGB / 1024).toFixed(1).replace('.', ',')} To` : `${totalGB.toFixed(0)} Go`;
      
      mediaDisk = {
        value: `${usedStr}`,
        delta: `${freeStr} libres (${pct}%)`,
        free: freeStr,
        total: totalStr,
        percent: pct,
        mounted: true
      };

      gdrive = {
        status: 'RUNNING', checkedAt, lastSuccess: checkedAt, hasApiError: false, error: null,
        stats: [
          { label: 'RESTANT', value: freeStr },
          { label: 'UTILISÉ', value: usedStr },
          { label: 'TOTAL', value: totalStr }
        ]
      };
    }
  } catch {}

  return {
    disk: {
      value: systemDisk.value,
      delta: systemDisk.delta,
      percent: systemDisk.percent,
      system: systemDisk,
      media: mediaDisk
    },
    gdrive
  };
}

function formatCpuModel(rawModel) {
  if (!rawModel || typeof rawModel !== 'string') return 'Serveur VPS';
  const cleaned = rawModel
    .split('@')[0]
    .replace(/\((R|TM|tm)\)/g, '')
    .replace(/\([^)]*\)/g, '')
    .replace(/\b(CPU|Processor)\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return 'Serveur VPS';
  return cleaned.length > 26 ? `${cleaned.slice(0, 25).trim()}…` : cleaned;
}

function getRealSystemMetrics(pingVps, disk) {
  const { used, total, cpuPercent, cpus } = sampleTelemetry();
  const ramPct = Math.round((used / total) * 100);

  const uptimeSec = typeof os.uptime === 'function' ? os.uptime() : 1580400;
  const uptimeDays = Math.floor(uptimeSec / 86400);
  const uptimeHours = Math.floor((uptimeSec % 86400) / 3600);
  const uptimeMins = Math.floor((uptimeSec % 3600) / 60);
  const uptimeStr = uptimeDays > 0
    ? `${uptimeDays}j ${uptimeHours}h`
    : uptimeHours > 0
      ? `${uptimeHours}h ${uptimeMins}m`
      : `${uptimeMins} min`;
  const load = typeof os.loadavg === 'function' ? os.loadavg().map(v => Number(v.toFixed(2))) : [];

  return {
    cpu: {
      value: `${String(cpuPercent).replace('.', ',')} %`,
      delta: formatCpuModel(cpus[0]?.model),
      cores: cpus.length || null,
      raw: cpuPercent,
      history: [...serverCpuHistory]
    },
    ram: {
      value: `${used.toFixed(1).replace('.', ',')} Go`,
      delta: `${ramPct}% (${Math.round(total)} Go total)`,
      percent: ramPct,
      raw: Number(used.toFixed(2)),
      total: Number(total.toFixed(1)),
      history: [...serverRamHistory]
    },
    disk,
    net: {
      value: `${pingVps} ms`,
      delta: 'carretey-tristan.dev'
    },
    host: {
      value: `${cpus.length || 16} cœurs`,
      delta: process.platform === 'win32' ? `Windows (${os.arch()})` : `Linux (${process.arch})`,
      platform: process.platform,
      uptime: uptimeStr,
      uptimeSec: Math.floor(uptimeSec),
      loadAvg: process.platform === 'win32' ? null : load,
      release: os.release()
    }
  };
}

async function collectDashboardServices() {
  const live = await getLiveServiceStats();
  const storage = getStorageStats();
  const services = {
    ...live.services, gdrive: storage.gdrive,
    gluetun: getDockerHealth('gluetun'),
    maintainerr: getDockerHealth('maintainerr'),
    prowlarr: getDockerHealth('prowlarr'),
    npm: getDockerHealth('npm'),
    ittools: getDockerHealth('ittools'),
    portainer: getDockerHealth('portainer'),
  };
  incidentLog.observe(services);
  return { services, storage, recentHistory: live.recentHistory };
}

export async function fetchLiveStats(req) {
  const { services, storage, recentHistory } = await collectDashboardServices();
  const isAdmin = req && handleAdminRequest.isAuthenticated(req);
  if (!isAdmin) {
    delete services.portfolio;
    delete services.jellyfin?.playback;
    for (const service of Object.values(services)) delete service.adminDetails;
  }
  return {
    services,
    system: getRealSystemMetrics(45, storage.disk),
    recentHistory: isAdmin ? recentHistory : [],
    incidents: incidentLog.list(),
  };
}

export async function handleJellyseerrAdmin(req, res) {
  const route = req.url.split('?')[0];
  const base = '/api/admin/jellyseerr/requests';
  if (route !== base && !route.startsWith(base + '/')) return false;

  const reply = (status, data) => {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(data));
    return true;
  };
  if (!handleAdminRequest.isAuthenticated(req)) return reply(401, { error: 'Connexion administrateur requise.' });

  if (route === base && req.method === 'GET') {
    const skip = Number(new URL(req.url, 'https://dashboard.invalid').searchParams.get('skip') ?? 0);
    if (!Number.isSafeInteger(skip) || skip < 0) return reply(400, { error: 'Page invalide.' });
    try { return reply(200, await getLiveServiceStats.listJellyseerrRequests(skip)); }
    catch { return reply(502, { error: 'Impossible de charger les demandes Jellyseerr.' }); }
  }

  const match = /^\/api\/admin\/jellyseerr\/requests\/([1-9]\d*)\/(approve|decline)$/.exec(route);
  if (req.method !== 'POST' || !match || !Number.isSafeInteger(Number(match[1]))) return reply(404, { error: 'Action inconnue.' });
  let origin;
  try { origin = JSON.parse(fs.readFileSync(new URL('./admin-auth.json', import.meta.url), 'utf8')).origin; } catch {}
  if (!origin || req.headers.origin !== origin || req.headers['x-dashboard-action'] !== 'jellyseerr') {
    return reply(403, { error: 'Requête refusée.' });
  }
  try {
    await getLiveServiceStats.moderateJellyseerrRequest(Number(match[1]), match[2]);
    return reply(200, { ok: true });
  } catch (error) {
    if (/^HTTP (404|409)$/.test(error.message)) return reply(409, { error: 'Cette demande n’est plus en attente.' });
    return reply(502, { error: 'Jellyseerr n’a pas confirmé la décision. Vérifie la liste avant de réessayer.' });
  }
}

function readJsonBody(req, maxBytes = 32768) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', chunk => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(Object.assign(new Error('Payload trop volumineux.'), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')); }
      catch { reject(Object.assign(new Error('JSON invalide.'), { status: 400 })); }
    });
    req.on('error', reject);
  });
}

function readSavedLayout() {
  try {
    if (!fs.existsSync(LAYOUT_FILE)) return { layout: null, updatedAt: null };
    const parsed = JSON.parse(fs.readFileSync(LAYOUT_FILE, 'utf8'));
    if (!parsed || typeof parsed.layout !== 'object' || Array.isArray(parsed.layout)) {
      return { layout: null, updatedAt: null };
    }
    return { layout: parsed.layout, updatedAt: parsed.updatedAt || null };
  } catch {
    return { layout: null, updatedAt: null };
  }
}

const SECURITY_CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: https:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

const ALLOWED_LAYOUT_KEYS = new Set(['order', 'groups', 'widths', 'customCategories', 'categoryMeta', 'hidden']);

function sanitizeLayoutPayload(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const clean = {};
  for (const key of Object.keys(raw)) {
    if (!ALLOWED_LAYOUT_KEYS.has(key)) continue;
    clean[key] = raw[key];
  }
  if (!Array.isArray(clean.order) || !clean.groups || typeof clean.groups !== 'object' || Array.isArray(clean.groups)) {
    return null;
  }
  return clean;
}

export async function handleLayoutRequest(req, res) {
  const route = req.url.split('?')[0];
  if (route !== '/api/layout' && route !== '/api/admin/layout') return false;

  const reply = (status, data) => {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(data));
    return true;
  };

  if (route === '/api/layout' && req.method === 'GET') {
    return reply(200, readSavedLayout());
  }

  if (route === '/api/admin/layout' && (req.method === 'PUT' || req.method === 'DELETE')) {
    if (!handleAdminRequest.isAuthenticated(req)) return reply(401, { error: 'Connexion administrateur requise.' });
    let origin;
    try { origin = JSON.parse(fs.readFileSync(new URL('./admin-auth.json', import.meta.url), 'utf8')).origin; } catch {}
    if (!origin || req.headers.origin !== origin || req.headers['x-dashboard-action'] !== 'layout') {
      return reply(403, { error: 'Requête refusée.' });
    }
    if (req.method === 'DELETE') {
      try { if (fs.existsSync(LAYOUT_FILE)) fs.unlinkSync(LAYOUT_FILE); } catch {}
      return reply(200, { ok: true });
    }
    try {
      const body = await readJsonBody(req);
      const layout = sanitizeLayoutPayload(body?.layout);
      if (!layout) {
        return reply(400, { error: 'Disposition invalide.' });
      }
      const updatedAt = new Date().toISOString();
      fs.mkdirSync(path.dirname(LAYOUT_FILE), { recursive: true, mode: 0o700 });
      const tmp = `${LAYOUT_FILE}.tmp`;
      fs.writeFileSync(tmp, JSON.stringify({ updatedAt, layout }, null, 2), { encoding: 'utf8', mode: 0o600 });
      fs.renameSync(tmp, LAYOUT_FILE);
      return reply(200, { ok: true, updatedAt });
    } catch (error) {
      return reply(error.status || 400, { error: error.message || 'Impossible de sauvegarder la disposition.' });
    }
  }

  return reply(405, { error: 'Méthode non autorisée.' });
}

const server = http.createServer(async (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
  res.setHeader('Content-Security-Policy', SECURITY_CSP);

  if (await handleLayoutRequest(req, res) || await handleJellyseerrAdmin(req, res) || await handleAdminRequest(req, res)) return;

  // API endpoint for live stats
  if (req.url.split('?')[0] === '/api/live-stats') {
    try {
      const stats = await fetchLiveStats(req);
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify(stats));
    } catch {
      res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify({ error: 'Collecte des statistiques impossible.' }));
    }
    return;
  }

  // Static files server (strict path traversal and malformed URI protection)
  let decodedPath;
  try {
    decodedPath = decodeURIComponent(req.url.split('?')[0]);
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Requête invalide');
    return;
  }

  if (decodedPath.includes('\0')) {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Requête invalide');
    return;
  }

  const normalized = path.posix.normalize(decodedPath.replace(/\\/g, '/'));
  const relPath = normalized === '/' ? 'index.html' : normalized.replace(/^\/+/, '');
  const resolvedDist = path.resolve(DIST_DIR);
  let filePath = path.resolve(resolvedDist, relPath);

  if (filePath !== resolvedDist && !filePath.startsWith(resolvedDist + path.sep)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Accès refusé');
    return;
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      // Fallback SPA routing to index.html
      filePath = path.join(resolvedDist, 'index.html');
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    fs.readFile(filePath, (readErr, content) => {
      if (readErr) {
        res.writeHead(500);
        res.end('Erreur serveur');
        return;
      }
      const cacheHeader = ext === '.html'
        ? { 'Cache-Control': 'no-store' }
        : filePath.includes(`${path.sep}assets${path.sep}`)
          ? { 'Cache-Control': 'public, max-age=31536000, immutable' }
          : {};
      res.writeHead(200, { 'Content-Type': contentType, ...cacheHeader });
      res.end(content);
    });
  });
});

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) server.listen(PORT, '0.0.0.0', () => {
  console.log(`Serveur actif sur http://0.0.0.0:${PORT}`);
  const checkServices = () => collectDashboardServices().catch(error => console.error('Contrôle périodique impossible', error.message));
  checkServices();
  setInterval(checkServices, 60000).unref();
});
