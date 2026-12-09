import { handleAdminRequest } from './admin-auth.mjs';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { fetchLiveStats, handleJellyseerrAdmin, handleLayoutRequest, stopTelemetry } from './server.mjs';

// Load server-only variables; only VITE_* variables are exposed to the browser.
Object.assign(process.env, loadEnv(process.env.NODE_ENV || 'development', process.cwd(), ''));

async function middleware(req, res, next) {
  if (await handleLayoutRequest(req, res) || await handleJellyseerrAdmin(req, res) || await handleAdminRequest(req, res)) return;
  if (req.url.split('?')[0] !== '/api/live-stats') return next();
  fetchLiveStats(req).then(payload => {
    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(payload));
  }).catch(() => {
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Collecte API impossible' }));
  });
}
export default defineConfig({ plugins: [react(), {
  name: 'live-api',
  configureServer(server) { server.middlewares.use(middleware); server.httpServer?.once('close', stopTelemetry); },
  configurePreviewServer(server) { server.middlewares.use(middleware); server.httpServer?.once('close', stopTelemetry); },
}] });
