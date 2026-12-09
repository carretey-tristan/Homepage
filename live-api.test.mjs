import test from 'node:test';
import assert from 'node:assert/strict';
import { createLiveApi } from './live-api.mjs';

const json = data => new Response(JSON.stringify(data));
const fixtures = {
  '/Sessions': [], '/Items/Counts': { MovieCount: 0, SeriesCount: 0 },
  '/api/v3/movie': [], '/api/v3/series': [], '/api/v3/queue': { totalRecords: 0 },
  '/api/v3/wanted/missing': { totalRecords: 0 }, '/api/v3/history': { records: [] },
  '/api/v1/request/count': { pending: 0, approved: 0, available: 0 },
  '/api/v2/transfer/info': { dl_info_speed: 0, up_info_speed: 0 }, '/api/v2/torrents/info': [],
  '/api/v2/cruddb': { table1Count: 0, table2Count: 0, table3Count: 0, table4Count: 0, table5Count: 0, table6Count: 0, totalFileCount: 0, sizeDiff: 0 },
  '/history': { dates: ['2026-11-10'], values: [0] }, '/portfolio': { synthese: { total_valeur: 0, performance_globale: -2 } },
};
function mock(url) {
  const pathname = new URL(url).pathname;
  if (pathname === '/api/v2/auth/login') return new Response('Ok.', { headers: { 'set-cookie': 'SID=test; Path=/' } });
  assert.ok(pathname in fixtures, pathname);
  return json(fixtures[pathname]);
}
test('zero values, negative performance, real history, no session leakage', async () => {
  const p = await createLiveApi({ fetchImpl: async u => mock(u) })();
  for (const s of Object.values(p.services)) assert.equal(s.hasApiError, false);
  assert.equal(p.services.jellyseerr.stats[1].value, '0');
  assert.equal(p.services.tdarr.stats[0].value, '0');
  assert.equal(p.services.portfolio.stats[1].value, '-2.00%');
  assert.deepEqual(p.services.portfolio.history, [0]);
  assert.deepEqual(p.recentHistory, []);
  assert.ok(!JSON.stringify(p).includes('SID='));
});
test('HTTP failure preserves last successful data and reports failure', async () => {
  let fail = false, time = 0;
  const read = createLiveApi({ now: () => time, fetchImpl: async u => fail ? new Response('', { status: 401 }) : mock(u) });
  const first = await read(); fail = true; time = 21000;
  const second = await read();
  assert.match(second.services.jellyfin.error, /HTTP 401/);
  assert.equal(second.services.jellyfin.hasApiError, true);
  assert.deepEqual(second.services.jellyfin.stats, first.services.jellyfin.stats);
  assert.equal(second.services.jellyfin.lastSuccess, first.services.jellyfin.lastSuccess);
});
test('cold failures never return demo figures; invalid JSON is visible', async () => {
  const p = await createLiveApi({ fetchImpl: async () => new Response('<html>Login</html>') })();
  assert.equal(p.services.jellyfin.hasApiError, true);
  assert.match(p.services.jellyfin.error, /non JSON/);
  assert.equal(p.services.jellyfin.stats[0].value, '—');
});
test('concurrent readers share requests and cache', async () => {
  let calls = 0;
  const read = createLiveApi({ fetchImpl: async u => { calls++; return mock(u); } });
  await Promise.all([read(), read(), read()]);
  const initial = calls; await read(); assert.equal(calls, initial);
  assert.equal(initial, 16);
});
test('expired qBittorrent session is renewed in the same collection', async () => {
  let logins = 0, time = 0;
  const read = createLiveApi({ now: () => time, fetchImpl: async u => {
    if (new URL(u).pathname === '/api/v2/auth/login') logins++;
    if (time && u.includes('/api/v2/transfer/info') && logins === 1) return new Response('', { status: 403 });
    return mock(u);
  } });
  await read(); time = 21000;
  const p = await read();
  assert.equal(logins, 2); assert.equal(p.services.qbittorrent.hasApiError, false);
});
test('failed public endpoint falls back to configured default private address', async () => {
  const p = await createLiveApi({ fetchImpl: async u => u.startsWith('https://jellyfin.') ? new Response('', { status: 503 }) : mock(u) })();
  assert.equal(p.services.jellyfin.hasApiError, false);
});

test('Jellyfin maps playback details without raw session data and excludes paused streams from the count', async () => {
  const sessions = [
    {
      UserName: 'Viewer', DeviceName: 'TV', Client: 'Jellyfin',
      RemoteEndPoint: 'private-address',
      NowPlayingItem: { Name: 'Episode', SeriesName: 'Series', ParentIndexNumber: 2, IndexNumber: 3, RunTimeTicks: 1200000000, Path: 'private-path' },
      PlayState: { PositionTicks: 600000000, PlayMethod: 'Transcode' },
      TranscodingInfo: { Width: 1920, Height: 1080, VideoCodec: 'h264' },
    },
    { NowPlayingItem: { Name: 'Paused' }, PlayState: { IsPaused: true } },
    { UserName: 'Idle' },
  ];
  const read = createLiveApi({ fetchImpl: async url => url.endsWith('/Sessions') ? json(sessions) : mock(url) });
  const { services: { jellyfin } } = await read();
  assert.equal(jellyfin.stats[0].value, '1');
  assert.equal(jellyfin.playback.length, 2);
  assert.deepEqual(jellyfin.playback[0], {
    title: 'Episode', series: 'Series', season: 2, episode: 3, user: 'Viewer', device: 'TV', client: 'Jellyfin',
    paused: false, method: 'Transcode', duration: 120, position: 60, width: 1920, height: 1080, codec: 'h264',
  });
  assert.equal(jellyfin.playback[1].paused, true);
  assert.ok(!JSON.stringify(jellyfin.playback).includes('private-'));
});


test('Tdarr uses proxy auth, correct collection, viewable counts and GB units', async () => {
  const read = createLiveApi({ env: { TDARR_BASIC_USERNAME: 'user', TDARR_BASIC_PASSWORD: 'test' }, fetchImpl: async (url, options) => {
    if (url.endsWith('/api/v2/cruddb')) {
      assert.equal(options.headers.Authorization, 'Basic ' + Buffer.from('user:test').toString('base64'));
      assert.equal(JSON.parse(options.body).data.collection, 'StatisticsJSONDB');
      return json({ table1Count: 99, table1ViewableCount: 0, table2Count: 20, table3Count: 3, table4Count: 4, table5Count: 5, table6Count: 6, sizeDiff: 695.5 });
    }
    return mock(url);
  } });
  const result = await read();
  assert.deepEqual(result.services.tdarr.stats.map(s => s.value), ['4', '25', '9', '695.5 Go']);
});

test('qBittorrent accepts HTTP 204 login with a session cookie', async () => {
  const result = await createLiveApi({ fetchImpl: async url => url.endsWith('/api/v2/auth/login')
    ? new Response(null, { status: 204, headers: { 'set-cookie': 'SID=test; Path=/' } }) : mock(url) })();
  assert.equal(result.services.qbittorrent.hasApiError, false);
});

test('admin previews include active torrent progress and prioritize Arr queue warnings', async () => {
  const read = createLiveApi({ fetchImpl: async url => {
    const path = new URL(url).pathname;
    if (path === '/api/v2/torrents/info') return json([
      { name: 'Téléchargement', state: 'downloading', progress: 0.42, dlspeed: 1024, eta: 600, save_path: '/private' },
      { name: 'Inactif', state: 'pausedUP', progress: 1, dlspeed: 0, eta: 535800, ratio: 0 },
      { name: 'Sans estimation', state: 'stalledUP', progress: 1, eta: 8640000, ratio: 0.18 },
    ]);
    if (path === '/api/v3/queue') return json({ totalRecords: 2, records: [
      { title: 'Normal', status: 'downloading', size: 10, sizeleft: 5 },
      { title: 'Import bloqué', trackedDownloadStatus: 'warning', statusMessages: [{ messages: ['Fichier en cours d’utilisation'] }] },
    ] });
    return mock(url);
  } });
  const { services } = await read();
  const [download, completed, uploading] = services.qbittorrent.adminDetails;
  assert.deepEqual(download.items, [{ title: 'Téléchargement', progress: 42, detail: 'Téléchargement · ↓ 1 Ko/s', secondsLeft: 600 }]);
  assert.equal(services.qbittorrent.stats.find(stat => stat.label === 'SEED').value, '2');
  assert.deepEqual(completed.items, [
    { title: 'Inactif', progress: null, detail: 'En pause', secondsLeft: 535800, ratio: 0 },
    { title: 'Sans estimation', progress: null, detail: 'En partage, sans débit', secondsLeft: null, ratio: 0.18 },
  ]);
  assert.deepEqual(uploading.items, []);
  const [queue] = services.sonarr.adminDetails;
  assert.equal(queue.items[0].title, 'Import bloqué');
  assert.equal(queue.items[0].note, 'Fichier en cours d’utilisation');
  assert.equal(queue.items[1].progress, 50);
});

test('Jellyseerr resolves requested titles and preserves counts when a preview fails', async () => {
  const read = createLiveApi({ fetchImpl: async url => {
    const { pathname, searchParams } = new URL(url);
    if (pathname === '/api/v1/request/count') return json({ pending: 0, approved: 31, available: 1 });
    if (pathname === '/api/v1/request' && searchParams.get('filter') === 'available') return new Response(null, { status: 503 });
    if (pathname === '/api/v1/request' && searchParams.get('filter') === 'approved') return json({ results: [{
      id: 42, type: 'tv', createdAt: '2026-11-12T19:24:00Z', is4k: true,
      media: { tmdbId: 123, status4k: 4 }, requestedBy: { displayName: 'admin@example.com', jellyfinUsername: 'Lecteur' },
    }] });
    if (pathname === '/api/v1/tv/123') return json({ name: 'Une série' });
    return mock(url);
  } });
  const { services: { jellyseerr } } = await read();
  assert.equal(jellyseerr.hasApiError, false);
  assert.deepEqual(jellyseerr.stats.map(stat => stat.value), ['0', '31', '1']);
  const [pending, approved, available] = jellyseerr.adminDetails;
  assert.equal(pending.empty, 'Aucune demande à valider.');
  assert.deepEqual(approved.items, [{
    title: 'Une série', detail: 'Série · 4K · Partiellement disponible · Demandée par Lecteur', date: '2026-11-12T19:24:00Z',
  }]);
  assert.equal(available.empty, 'Détail des demandes indisponible.');
});

test('Jellyseerr lists pending requests and submits each decision once', async () => {
  const decisions = [];
  const read = createLiveApi({ env: { JELLYSEERR_URL: 'https://jellyseerr.test', JELLYSEERR_API_KEY: 'server-only' }, fetchImpl: async (url, options) => {
    const { pathname, searchParams } = new URL(url);
    assert.equal(options.headers['X-Api-Key'], 'server-only');
    if (pathname === '/api/v1/request') {
      assert.equal(searchParams.get('filter'), 'pending');
      assert.equal(searchParams.get('skip'), '8');
      return json({ pageInfo: { results: 20 }, results: [{ id: 7, type: 'movie', media: { title: 'Film' } }] });
    }
    if (pathname.endsWith('/approve') || pathname.endsWith('/decline')) {
      assert.equal(options.method, 'POST');
      decisions.push(pathname);
      return new Response(null, { status: 204 });
    }
    const id = Number(pathname.split('/').at(-1));
    return json({ id, status: id === 9 ? 2 : 1 });
  } });
  const list = await read.listJellyseerrRequests(8);
  assert.equal(list.hasMore, true);
  assert.equal(list.items[0].title, 'Film');
  await read.moderateJellyseerrRequest(7, 'approve');
  await read.moderateJellyseerrRequest(8, 'decline');
  await assert.rejects(read.moderateJellyseerrRequest(9, 'approve'), /409/);
  assert.deepEqual(decisions, ['/api/v1/request/7/approve', '/api/v1/request/8/decline']);
});
