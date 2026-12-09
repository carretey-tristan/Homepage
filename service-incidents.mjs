import fs from 'node:fs';
import path from 'node:path';

const recoveredLimit = 100;

export function createIncidentLog(file) {
  let incidents = [];
  try {
    incidents = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (!Array.isArray(incidents)) throw new Error('Historique invalide');
  } catch (error) {
    if (error.code !== 'ENOENT') console.error('Lecture de l’historique des pannes impossible', error.message);
    incidents = [];
  }

  function observe(services) {
    const next = incidents.map(incident => ({ ...incident }));
    let changed = false;
    for (const [id, service] of Object.entries(services)) {
      if (id === 'portfolio' || !service.checkedAt) continue;
      const active = next.find(incident => incident.service === id && !incident.endedAt);
      if (!active && service.status === 'INDISPONIBLE') {
        next.unshift({ service: id, startedAt: service.checkedAt, endedAt: null });
        changed = true;
      } else if (active && !service.hasApiError && service.lastSuccess && service.checkedAt >= active.startedAt) {
        active.endedAt = service.checkedAt;
        changed = true;
      }
    }
    if (!changed) return;

    let recovered = 0;
    const retained = next.filter(incident => !incident.endedAt || recovered++ < recoveredLimit);
    try {
      fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
      const temporary = file + '.tmp';
      fs.writeFileSync(temporary, JSON.stringify(retained), { mode: 0o600 });
      fs.renameSync(temporary, file);
      incidents = retained;
    } catch (error) {
      console.error('Écriture de l’historique des pannes impossible', error.message);
    }
  }

  return { observe, list: () => incidents };
}
