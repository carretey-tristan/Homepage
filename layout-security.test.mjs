import test from 'node:test';
import assert from 'node:assert/strict';
import { Readable } from 'node:stream';
import { handleLayoutRequest, stopTelemetry } from './server.mjs';

function fakeReq(url, method = 'GET', headers = {}, body = null) {
  const payload = body == null ? '' : typeof body === 'string' ? body : JSON.stringify(body);
  const stream = Readable.from(payload ? [Buffer.from(payload)] : []);
  stream.url = url;
  stream.method = method;
  stream.headers = headers;
  return stream;
}

function fakeRes() {
  let status = null;
  let headers = {};
  let raw = '';
  return {
    writeHead(code, hdrs = {}) { status = code; headers = hdrs; },
    end(chunk = '') { raw += chunk; },
    get status() { return status; },
    get headers() { return headers; },
    json() { return JSON.parse(raw); },
  };
}

test('GET /api/layout returns JSON without requiring auth', async () => {
  const res = fakeRes();
  const handled = await handleLayoutRequest(fakeReq('/api/layout', 'GET'), res);
  assert.equal(handled, true);
  assert.equal(res.status, 200);
  assert.equal(res.headers['Cache-Control'], 'no-store');
  const data = res.json();
  assert.ok('layout' in data);
});

test('PUT and DELETE /api/admin/layout reject unauthenticated callers with 401', async () => {
  for (const method of ['PUT', 'DELETE']) {
    const res = fakeRes();
    const handled = await handleLayoutRequest(
      fakeReq('/api/admin/layout', method, { 'x-dashboard-action': 'layout' }, { layout: { order: [], groups: {} } }),
      res,
    );
    assert.equal(handled, true);
    assert.equal(res.status, 401);
  }
});

test('unsupported methods on /api/layout return 405', async () => {
  const res = fakeRes();
  const handled = await handleLayoutRequest(fakeReq('/api/layout', 'POST'), res);
  assert.equal(handled, true);
  assert.equal(res.status, 405);
  stopTelemetry();
});
