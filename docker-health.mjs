import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export function formatDockerHealth(snapshot, now = Date.now()) {
  const age = now - Date.parse(snapshot?.checkedAt);
  const base = { ping: null, stats: [], lastSuccess: null, checkedAt: Number.isFinite(age) ? snapshot.checkedAt : null };
  if (!Number.isFinite(age) || age < -30000 || age > 150000) {
    return { ...base, status: 'NON VÉRIFIÉ', hasApiError: true, error: 'Contrôle Docker absent ou trop ancien' };
  }
  const state = snapshot?.status;
  const health = snapshot?.health;
  if (state !== 'running') return { ...base, status: state === 'unknown' ? 'NON VÉRIFIÉ' : 'INDISPONIBLE', hasApiError: true, error: state === 'unknown' ? 'Contrôle Docker indisponible' : 'Conteneur arrêté' };
  if (health !== 'healthy') return { ...base, status: health === 'unhealthy' ? 'INDISPONIBLE' : 'NON VÉRIFIÉ', hasApiError: true, error: health === 'unhealthy' ? (snapshot.error || 'Contrôle de santé Docker en échec') : 'Contrôle de santé Docker en attente' };
  return { ...base, status: 'HEALTHY', hasApiError: false, error: null, lastSuccess: snapshot.checkedAt };
}

export function getDockerHealth(name = 'gluetun') {
  try {
    const file = path.join(path.dirname(fileURLToPath(import.meta.url)), 'host-status', `${name}.json`);
    return formatDockerHealth(JSON.parse(fs.readFileSync(file, 'utf8')));
  } catch { return formatDockerHealth(null); }
}
