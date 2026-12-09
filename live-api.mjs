// Server-only collectors shared by Vite and the production HTTP server.

const definitions = {
  jellyfin: ['FLUX ACTIFS', 'FILMS', 'SÉRIES'],
  radarr: ['WANTED', 'MISSING', 'QUEUED', 'MOVIES'],
  sonarr: ['WANTED', 'QUEUED', 'SERIES'],
  jellyseerr: ['PENDING', 'APPROVED', 'AVAILABLE'],
  qbittorrent: ['LEECH', 'DOWNLOAD', 'SEED', 'UPLOAD'],
  tdarr: ['QUEUE', 'PROCESSED', 'ERRORED', 'SAVED'],
  portfolio: ['VALEUR', 'PERF'],
};
const defaults = {
  jellyfin: ['https://jellyfin.carretey-tristan.dev', 'http://172.17.0.1:8096'],
  radarr: ['https://radarr.carretey-tristan.dev', 'http://172.17.0.1:7878'],
  sonarr: ['https://sonarr.carretey-tristan.dev', 'http://172.17.0.1:8989'],
  jellyseerr: ['https://jellyseerr.carretey-tristan.dev', 'http://172.17.0.1:5055'],
  qbittorrent: ['https://torrent.carretey-tristan.dev', 'http://172.17.0.1:8080'],
  tdarr: ['https://tdarr.carretey-tristan.dev', 'http://172.17.0.1:8265'],
  portfolio: ['https://portfolio.carretey-tristan.dev'],
};
function count(value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) throw new Error('Réponse API incomplète');
  return value;
}
function array(value) {
  if (!Array.isArray(value)) throw new Error('Format de réponse API inattendu');
  return value;
}
function speed(value) {
  let n = count(value), i = 0;
  const units = ['B/s', 'Ko/s', 'Mo/s', 'Go/s'];
  while (n >= 1024 && i < units.length - 1) { n /= 1024; i++; }
  return `${n.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} ${units[i]}`;
}

const torrentStates = {
  downloading: 'Téléchargement', forcedDL: 'Téléchargement forcé', stalledDL: 'Sans débit',
  metaDL: 'Récupération des métadonnées', queuedDL: 'En attente', error: 'Erreur', missingFiles: 'Fichiers manquants',
};
const seedStates = {
  uploading: 'En partage', forcedUP: 'Partage forcé', stalledUP: 'En partage, sans débit',
  queuedUP: 'Partage en attente', pausedUP: 'En pause', stoppedUP: 'Arrêté', checkingUP: 'Vérification',
};

const torrentEta = eta => Number.isFinite(eta) && eta >= 0 && eta < 8640000 ? eta : null;

function torrentDetails(torrents) {
  const named = torrents.filter(torrent => typeof torrent.name === 'string' && torrent.name);
  const downloading = named.filter(torrent => torrentStates[torrent.state] || torrent.dlspeed > 0);
  const uploading = named.filter(torrent => torrent.upspeed > 0).sort((a, b) => b.upspeed - a.upspeed);
  const completed = named.filter(torrent => torrent.progress === 1).sort((a, b) => (b.upspeed || 0) - (a.upspeed || 0));
  const row = torrent => ({
    title: torrent.name,
    progress: Number.isFinite(torrent.progress) && torrent.progress < 1 ? Math.round(torrent.progress * 100) : null,
    detail: [torrentStates[torrent.state] || seedStates[torrent.state], torrent.dlspeed > 0 && `↓ ${speed(torrent.dlspeed)}`,
      torrent.upspeed > 0 && `↑ ${speed(torrent.upspeed)}`].filter(Boolean).join(' · '),
    secondsLeft: torrent.dlspeed > 0 ? torrentEta(torrent.eta) : null,
  });
  const completedRow = torrent => ({
    ...row(torrent),
    secondsLeft: torrentEta(torrent.eta),
    ratio: Number.isFinite(torrent.ratio) && torrent.ratio >= 0 ? torrent.ratio : null,
  });
  return [
    { title: 'Téléchargements et blocages', metrics: ['LEECH', 'DOWNLOAD'], empty: 'Aucun téléchargement actif ou bloqué.', items: downloading.slice(0, 4).map(row) },
    { title: 'Torrents terminés', metrics: ['SEED'], empty: 'Aucun torrent terminé.', items: completed.slice(0, 20).map(completedRow), remaining: Math.max(0, completed.length - 20) },
    { title: 'Envois en cours', metrics: ['UPLOAD'], empty: 'Aucun torrent en train d’envoyer.', items: uploading.slice(0, 4).map(row), remaining: Math.max(0, uploading.length - 4) },
  ];
}

const queueStates = { downloading: 'Téléchargement', queued: 'En attente', completed: 'Téléchargé', paused: 'En pause', failed: 'Échec', delay: 'Différé' };
const historyEvents = { grabbed: 'Version récupérée', downloadFolderImported: 'Fichier importé', downloadFailed: 'Échec du téléchargement', movieFileDeleted: 'Fichier supprimé', episodeFileDeleted: 'Fichier supprimé', downloadImported: 'Fichier importé' };
const requestSections = [
  { filter: 'pending', title: 'Dernières demandes en attente', metric: 'PENDING', empty: 'Aucune demande à valider.' },
  { filter: 'approved', title: 'Dernières demandes approuvées', metric: 'APPROVED', empty: 'Aucune demande approuvée.' },
  { filter: 'available', title: 'Dernières demandes disponibles', metric: 'AVAILABLE', empty: 'Aucune demande disponible.' },
];
const requestMediaStates = { 2: 'En attente', 3: 'En cours de traitement', 4: 'Partiellement disponible', 5: 'Disponible' };

function arrDetails(queue, missing, history) {
  const records = Array.isArray(queue.records) ? queue.records.filter(record => typeof record.title === 'string' && record.title) : [];
  const hasProblem = record => ['warning', 'error'].includes(record.trackedDownloadStatus) || record.status === 'failed';
  const queueItems = [...records.filter(hasProblem), ...records.filter(record => !hasProblem(record))].slice(0, 4).map(record => {
    const sizeLeft = record.sizeleft ?? record.sizeLeft;
    const messageGroups = Array.isArray(record.statusMessages) ? record.statusMessages : [];
    const note = record.errorMessage || messageGroups.find(group => Array.isArray(group.messages) && group.messages[0])?.messages[0];
    return {
      title: record.title,
      progress: record.size > 0 && Number.isFinite(sizeLeft)
        ? Math.max(0, Math.min(100, Math.round(100 * (1 - sizeLeft / record.size)))) : null,
      detail: [hasProblem(record) ? 'À vérifier' : queueStates[record.status], record.downloadClient].filter(Boolean).join(' · '),
      note: typeof note === 'string' ? note.slice(0, 250) : undefined,
    };
  });
  return [
    { title: 'Éléments dans la file', metrics: ['QUEUED'], empty: queue.totalRecords === 0 ? 'La file est vide.' : 'Détail de la file indisponible.', items: queueItems },
    { title: 'Exemples de médias manquants', metrics: ['WANTED', 'MISSING'], items: missing.slice(0, 4) },
    { title: 'Dernière activité', metrics: ['MOVIES', 'SERIES'], items: history.map(entry => ({
      title: entry.event, detail: [entry.action, entry.badge !== '—' && entry.badge].filter(Boolean).join(' · '), date: entry.date,
    })) },
  ];
}

function jellyfinPlayback(session) {
  const item = session.NowPlayingItem;
  const state = session.PlayState;
  const transcode = session.TranscodingInfo;
  const sources = item.MediaSources ?? [];
  const source = sources.find(entry => entry.Id === state?.MediaSourceId)
    ?? (sources.length === 1 ? sources[0] : null);
  const video = (source?.MediaStreams ?? item.MediaStreams ?? []).find(stream => stream.Type === 'Video');
  const method = state?.PlayMethod ?? (transcode ? 'Transcode' : null);
  const duration = item.RunTimeTicks > 0 ? Math.floor(item.RunTimeTicks / 10000000) : null;
  const position = Number.isFinite(state?.PositionTicks)
    ? Math.max(0, Math.floor(state.PositionTicks / 10000000)) : null;
  return {
    title: item.Name || 'Titre inconnu',
    series: item.SeriesName || null,
    season: item.ParentIndexNumber ?? null,
    episode: item.IndexNumber ?? null,
    user: session.UserName || null,
    device: session.DeviceName || null,
    client: session.Client || null,
    paused: state?.IsPaused === true,
    method,
    duration,
    position,
    width: method === 'Transcode' ? (transcode?.Width ?? null) : (video?.Width ?? null),
    height: method === 'Transcode' ? (transcode?.Height ?? null) : (video?.Height ?? null),
    codec: method === 'Transcode' ? (transcode?.VideoCodec ?? null) : (video?.Codec ?? null),
  };
}

export function createLiveApi({ fetchImpl = globalThis.fetch, env = process.env, now = Date.now, ttl = 20000, timeout = 4000 } = {}) {
  const caches = Object.fromEntries(Object.keys(definitions).map(id => [id, {
    status: 'EN ATTENTE', hasApiError: false, stats: definitions[id].map(label => ({ label, value: '—' })),
    ping: null, lastSuccess: null, error: null, history: [], series: [],
  }]));
  const pending = new Map(), attempted = new Map(), cookies = new Map(), histories = {};
  const mediaTitles = new Map();
  async function request(base, route, options = {}, text = false) {
    let response;
    try {
      response = await fetchImpl(`${base}${route}`, { ...options, signal: AbortSignal.timeout(timeout), redirect: 'error' });
    } catch (error) {
      throw new Error(error.name === 'TimeoutError' || error.name === 'AbortError' ? 'Délai API dépassé' : 'Connexion API impossible');
    }
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    if (text) return response;
    try { return await response.json(); } catch { throw new Error('Réponse non JSON (proxy ou authentification)'); }
  }

  async function describeJellyseerrRequest(base, get, entry) {
    const media = entry.media ?? {};
    const type = entry.type ?? media.mediaType;
    const isSeries = type === 'tv';
    const category = isSeries ? 'Série' : type === 'movie' ? 'Film' : 'Média';
    let title = media.title || media.name;
    if (!title && (isSeries || type === 'movie') && Number.isSafeInteger(media.tmdbId) && media.tmdbId > 0) {
      const route = `/api/v1/${type}/${media.tmdbId}?language=fr`;
      const key = base + route;
      const cached = mediaTitles.get(key);
      if (cached && now() - cached.at < 3600000) title = cached.title;
      else {
        const details = await get(route).catch(() => null);
        title = isSeries ? details?.name : details?.title;
        if (typeof title === 'string' && title) {
          if (mediaTitles.size >= 128) mediaTitles.delete(mediaTitles.keys().next().value);
          mediaTitles.set(key, { at: now(), title });
        }
      }
    }
    const user = entry.requestedBy;
    const requester = [user?.displayName, user?.jellyfinUsername, user?.username].find(name => typeof name === 'string' && name.trim() && !name.includes('@'));
    const state = requestMediaStates[entry.is4k ? media.status4k : media.status];
    return {
      title: title || (entry.id != null ? `Demande nº ${entry.id}` : 'Titre indisponible'),
      detail: [category, entry.is4k && '4K', state, requester && `Demandée par ${requester}`].filter(Boolean).join(' · '),
      date: entry.createdAt,
    };
  }

  async function jellyseerrPreview(base, get, counts) {
    return Promise.all(requestSections.map(async ({ filter, title, metric, empty }) => {
      const section = { title, metrics: [metric], empty, items: [] };
      if (counts[filter] === 0) return section;
      const sort = filter === 'pending' ? 'added' : 'modified';
      const page = await get(`/api/v1/request?take=4&skip=0&filter=${filter}&sort=${sort}&sortDirection=desc`).catch(() => null);
      if (!Array.isArray(page?.results) || !page.results.length) return { ...section, empty: 'Détail des demandes indisponible.' };
      return { ...section, items: await Promise.all(page.results.slice(0, 4).map(entry => describeJellyseerrRequest(base, get, entry))) };
    }));
  }

  async function collect(id, base) {
    const key = env[`${id.toUpperCase()}_API_KEY`] || '';
    const headers = id === 'jellyfin' ? { Authorization: `MediaBrowser Client="Homepage", Device="Dashboard", DeviceId="homepage", Version="1", Token="${key}"` } : { 'X-Api-Key': key };
    const get = route => request(base, route, { headers });
    if (id === 'jellyfin') {
      const [sessions, totals] = await Promise.all([get('/Sessions'), get('/Items/Counts')]);
      const playback = array(sessions).filter(session => session.NowPlayingItem).map(jellyfinPlayback);
      return { values: [playback.filter(stream => !stream.paused).length, count(totals.MovieCount), count(totals.SeriesCount)], playback };
    }
    if (id === 'radarr' || id === 'sonarr') {
      const series = id === 'sonarr';
      const [items, queue, wanted] = await Promise.all([
        get(`/api/v3/${series ? 'series' : 'movie'}`), get('/api/v3/queue'),
        series ? get('/api/v3/wanted/missing?page=1&pageSize=5&includeSeries=true') : Promise.resolve(null),
      ]);
      const list = array(items), missing = list.filter(m => !m.hasFile && m.monitored).length;
      // History is optional: a history failure must not erase working service metrics.
      try {
        const history = await get('/api/v3/history?page=1&pageSize=3&sortKey=date&sortDirection=descending');
        histories[id] = array(history.records).map((r, i) => ({
          id: `${id}-${r.id ?? i}`, service: series ? 'Sonarr' : 'Radarr', event: r.sourceTitle || 'Événement',
          date: r.date, time: r.date ? new Date(r.date).toLocaleDateString('fr-FR') : '—',
          action: historyEvents[r.eventType],
          badge: r.quality?.quality?.name || '—',
          badgeColor: 'text-sky-300 bg-sky-500/15 border-sky-400/25', dotColor: 'bg-sky-400',
        }));
      } catch { histories[id] = []; }
      const missingRecords = series ? wanted.records : list.filter(item => !item.hasFile && item.monitored);
      const missingItems = (Array.isArray(missingRecords) ? missingRecords : [])
        .filter(item => typeof item.title === 'string' && item.title)
        .map(item => ({ title: item.series?.title ? `${item.series.title} — ${item.title}` : item.title }));
      return {
        values: series ? [count(wanted.totalRecords), count(queue.totalRecords), list.length] : [missing, missing, count(queue.totalRecords), list.length],
        adminDetails: arrDetails(queue, missingItems, histories[id]),
      };
    }
    if (id === 'jellyseerr') {
      const data = await get('/api/v1/request/count');
      const values = requestSections.map(({ filter }) => count(data[filter]));
      return { values, adminDetails: await jellyseerrPreview(base, get, data) };
    }
    if (id === 'qbittorrent') {
      const login = async () => {
        const response = await request(base, '/api/v2/auth/login', {
          method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', Referer: `${base}/` },
          body: new URLSearchParams({ username: env.QBITTORRENT_USERNAME || '', password: env.QBITTORRENT_PASSWORD || '' }).toString(),
        }, true);
        if (response.status !== 204 && (await response.text()).trim() !== 'Ok.') throw new Error('Authentification qBittorrent refusée');
        const cookie = response.headers.get('set-cookie')?.split(';')[0];
        if (!cookie) throw new Error('Session qBittorrent absente');
        cookies.set(base, cookie);
      };
      const read = route => request(base, route, { headers: { Cookie: cookies.get(base), Referer: `${base}/` } });
      if (!cookies.has(base)) await login();
      let transfer, torrents;
      try { [transfer, torrents] = await Promise.all([read('/api/v2/transfer/info'), read('/api/v2/torrents/info?filter=all')]); }
      catch (error) {
        cookies.delete(base);
        if (!/^HTTP (401|403)$/.test(error.message)) throw error;
        await login();
        [transfer, torrents] = await Promise.all([read('/api/v2/transfer/info'), read('/api/v2/torrents/info?filter=all')]);
      }
      const list = array(torrents);
      return {
        values: [list.filter(t => ['downloading', 'stalledDL'].includes(t.state)).length, speed(transfer.dl_info_speed), list.filter(t => t.progress === 1).length, speed(transfer.up_info_speed)],
        adminDetails: torrentDetails(list),
      };
    }
    if (id === 'tdarr') {
      const proxyHeaders = env.TDARR_BASIC_USERNAME && env.TDARR_BASIC_PASSWORD
        ? { Authorization: 'Basic ' + Buffer.from(`${env.TDARR_BASIC_USERNAME}:${env.TDARR_BASIC_PASSWORD}`).toString('base64') }
        : {};
      const data = await request(base, '/api/v2/cruddb', {
        method: 'POST', headers: { 'Content-Type': 'application/json', ...proxyHeaders, ...(key ? { 'x-api-key': key } : {}) },
        body: JSON.stringify({ data: { collection: 'StatisticsJSONDB', mode: 'getById', docID: 'statistics' } }),
      });
      const table = n => count(data[`table${n}ViewableCount`] ?? data[`table${n}Count`]);
      return {
        values: [table(1) + table(4), table(2) + table(5), table(3) + table(6), `${count(data.sizeDiff).toFixed(1)} Go`],
        adminDetails: Number.isFinite(data.totalFileCount) && data.totalFileCount > 0
          ? [{ title: 'Bibliothèque Tdarr', items: [{ title: `${data.totalFileCount.toLocaleString('fr-FR')} fichiers recensés` }] }]
          : undefined,
      };
    }
    const auth = env.PORTFOLIO_AUTHORIZATION || '';
    const [history, portfolio] = await Promise.all([
      request(base, '/history', { headers: { Authorization: auth } }),
      request(base, '/portfolio', { headers: { Authorization: auth } }),
    ]);
    const values = array(history.values).map(count), dates = array(history.dates);
    if (values.length !== dates.length) throw new Error('Historique API incohérent');
    const total = count(portfolio.synthese?.total_valeur), perf = count(portfolio.synthese?.performance_globale);
    return { values: [`${total.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`, `${perf >= 0 ? '+' : ''}${perf.toFixed(2)}%`], history: values, series: dates.map((d, i) => ({ d, v: values[i] })) };
  }
  function basesFor(id) {
    const configured = env[`${id.toUpperCase()}_URL`];
    return configured ? [configured.replace(/\/+$/, '')] : defaults[id];
  }

  const jellyseerrHeaders = () => ({ 'X-Api-Key': env.JELLYSEERR_API_KEY || '' });
  async function readJellyseerr(route) {
    let failure;
    for (const base of basesFor('jellyseerr')) {
      try {
        return { base, data: await request(base, route, { headers: jellyseerrHeaders() }) };
      } catch (error) { failure = error; }
    }
    throw failure;
  }

  async function listJellyseerrRequests(skip) {
    const { base, data } = await readJellyseerr(`/api/v1/request?take=8&skip=${skip}&filter=pending&sort=added&sortDirection=desc`);
    const get = route => request(base, route, { headers: jellyseerrHeaders() });
    const entries = array(data.results).filter(entry => Number.isSafeInteger(entry.id) && entry.id > 0);
    return {
      items: await Promise.all(entries.map(async entry => ({ id: entry.id, ...await describeJellyseerrRequest(base, get, entry) }))),
      hasMore: count(data.pageInfo?.results) > skip + 8,
    };
  }

  const updatingRequests = new Set();
  async function moderateJellyseerrRequest(id, decision) {
    if (updatingRequests.has(id)) throw new Error('HTTP 409');
    updatingRequests.add(id);
    try {
      const route = `/api/v1/request/${id}`;
      const { base, data } = await readJellyseerr(route);
      if (data.id !== id || data.status !== 1) throw new Error('HTTP 409');
      // A mutation is sent once, even when Jellyseerr's reply is lost.
      await request(base, `${route}/${decision}`, { method: 'POST', headers: jellyseerrHeaders() }, true);
    } finally {
      updatingRequests.delete(id);
      await pending.get('jellyseerr');
      attempted.delete('jellyseerr');
    }
  }

  async function refresh(id) {
    if (pending.has(id)) return pending.get(id);
    if (attempted.has(id) && now() - attempted.get(id) < ttl) return;
    const operation = (async () => {
      const bases = basesFor(id);
      const errors = [];
      for (const base of bases) {
        const start = now();
        try {
          const result = await collect(id, base);
          const checkedAt = new Date(now()).toISOString();
          caches[id] = { status: 'EN LIGNE', hasApiError: false, error: null, checkedAt, lastSuccess: checkedAt, ping: now() - start,
            stats: definitions[id].map((label, i) => ({ label, value: String(result.values[i]) })), history: result.history || [], series: result.series || [],
            ...(id === 'jellyfin' && { playback: result.playback }), adminDetails: result.adminDetails };
          return;
        } catch (error) { errors.push(`${new URL(base).host} : ${error.message}`); }
      }
      caches[id] = { ...caches[id], checkedAt: new Date(now()).toISOString(), hasApiError: true, status: 'INDISPONIBLE', ping: null, error: errors.join(' ; ') || 'API indisponible' };
      if (id === 'jellyfin') delete caches[id].playback;
      delete caches[id].adminDetails;
      if (id === 'sonarr' || id === 'radarr') histories[id] = [];
    })().finally(() => { attempted.set(id, now()); pending.delete(id); });
    pending.set(id, operation);
    return operation;
  }
  const readStats = async () => {
    await Promise.all(Object.keys(definitions).map(refresh));
    return { services: structuredClone(caches), recentHistory: Object.values(histories).flat().sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 6) };
  };
  return Object.assign(readStats, { listJellyseerrRequests, moderateJellyseerrRequest });
}
export const getLiveServiceStats = createLiveApi();
