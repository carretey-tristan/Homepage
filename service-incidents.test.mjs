import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { createIncidentLog } from './service-incidents.mjs';

test('incidents persist and close only after an observed recovery', t => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'service-incidents-'));
  const file = path.join(directory, 'incidents.json');
  t.after(() => {
    fs.rmSync(file, { force: true });
    fs.rmdirSync(directory);
  });
  const start = '2026-11-12T10:00:00.000Z';
  const end = '2026-11-12T10:05:00.000Z';
  const log = createIncidentLog(file);
  const down = { status: 'INDISPONIBLE', checkedAt: start, hasApiError: true };
  log.observe({ tdarr: down, portfolio: down });
  log.observe({ tdarr: down });
  assert.deepEqual(log.list(), [{ service: 'tdarr', startedAt: start, endedAt: null }]);

  const restarted = createIncidentLog(file);
  restarted.observe({ tdarr: { status: 'NON VÉRIFIÉ', checkedAt: end, hasApiError: true } });
  assert.equal(restarted.list()[0].endedAt, null);
  restarted.observe({ tdarr: { status: 'EN LIGNE', checkedAt: end, lastSuccess: end, hasApiError: false } });
  assert.deepEqual(createIncidentLog(file).list(), [{ service: 'tdarr', startedAt: start, endedAt: end }]);
});
