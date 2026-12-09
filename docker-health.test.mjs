import test from 'node:test';
import assert from 'node:assert/strict';
import { formatDockerHealth } from './docker-health.mjs';

const now = Date.now();
const snapshot = { status: 'running', health: 'healthy', checkedAt: new Date(now).toISOString() };
test('healthy requires a fresh running Docker container', () => {
  assert.equal(formatDockerHealth(snapshot, now).status, 'HEALTHY');
  assert.equal(formatDockerHealth({ ...snapshot, status: 'exited' }, now).hasApiError, true);
  assert.equal(formatDockerHealth({ ...snapshot, health: 'unhealthy' }, now).hasApiError, true);
  assert.equal(formatDockerHealth({ ...snapshot, health: 'starting' }, now).hasApiError, true);
});
test('stale, missing and malformed observations never report healthy', () => {
  assert.equal(formatDockerHealth(snapshot, now + 151000).hasApiError, true);
  assert.equal(formatDockerHealth(null, now).hasApiError, true);
  assert.equal(formatDockerHealth({ ...snapshot, checkedAt: 'bad' }, now).hasApiError, true);
});
