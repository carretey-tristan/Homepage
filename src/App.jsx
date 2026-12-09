import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import ServiceGrid from './ServiceGrid.jsx';
import {
  addCategory,
  applyLayoutPreset,
  resolveCategories,
  restoreLayout,
  toggleHiddenService,
} from './service-layout.mjs';
import JellyseerrRequests from './JellyseerrRequests.jsx';
import CommandBar from './components/CommandBar.jsx';
import CommandPalette from './components/CommandPalette.jsx';
import TelemetryStrip from './components/TelemetryStrip.jsx';
import FavoritesBar from './components/FavoritesBar.jsx';
import OrganizeToolbar from './components/OrganizeToolbar.jsx';
import ServiceCard, { hasServiceDetails, ServiceDetails } from './components/ServiceCard.jsx';
import RightPanel from './components/RightPanel.jsx';
import ThemeModal from './components/ThemeModal.jsx';
import {
  ACCENT_PRESETS,
  DEFAULT_SHORTCUTS,
  INITIAL_SERVICES,
  isVerifiedOnline,
  SERVICE_CATEGORIES,
  WALLPAPER_PRESETS,
} from './data/presets.jsx';

function readJsonStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function safeCssUrl(raw) {
  if (typeof raw !== 'string') return '';
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return '';
    const href = parsed.href;
    if (/['"()\\\r\n]/.test(href)) return '';
    return href;
  } catch {
    return '';
  }
}

export default function App() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminOpenTrigger, setAdminOpenTrigger] = useState(0);
  const [showJellyseerr, setShowJellyseerr] = useState(false);
  const [showThemeModal, setShowThemeModal] = useState(false);
  const [showPalette, setShowPalette] = useState(false);
  const [organizing, setOrganizing] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);

  // Filtre inline des services
  const [serviceFilter, setServiceFilter] = useState('all');
  const [serviceQuery, setServiceQuery] = useState('');

  // Apparence persistee
  const [accentId, setAccentId] = useState(() => {
    try {
      const saved = localStorage.getItem('homepage_accent_id');
      if (ACCENT_PRESETS.some(a => a.id === saved)) return saved;
    } catch {}
    return 'amber';
  });
  const [glassBlur, setGlassBlur] = useState(() => {
    const n = Number(readJsonStorage('homepage_glass_blur', 14));
    return Number.isFinite(n) && n >= 4 && n <= 24 ? n : 14;
  });
  const [glassOpacity, setGlassOpacity] = useState(() => {
    const n = Number(readJsonStorage('homepage_glass_opacity', 56));
    return Number.isFinite(n) && n >= 36 && n <= 82 ? n : 56;
  });
  const [customWallpapers, setCustomWallpapers] = useState(() => {
    const saved = readJsonStorage('homepage_custom_wallpapers', []);
    return Array.isArray(saved) ? saved : [];
  });
  const allWallpapers = useMemo(() => [...customWallpapers, ...WALLPAPER_PRESETS], [customWallpapers]);

  const [bgId, setBgId] = useState(() => {
    try {
      return localStorage.getItem('homepage_wallpaper_id') || 'mesh-obsidian';
    } catch {
      return 'mesh-obsidian';
    }
  });
  const currentBg = useMemo(
    () => allWallpapers.find(w => w.id === bgId) || allWallpapers[0],
    [allWallpapers, bgId],
  );

  // Application des tokens CSS sur :root
  useEffect(() => {
    const accent = ACCENT_PRESETS.find(a => a.id === accentId) || ACCENT_PRESETS[0];
    const root = document.documentElement;
    root.style.setProperty('--accent-rgb', accent.rgb);
    root.style.setProperty('--accent-strong', accent.hex);
    root.style.setProperty('--glass-blur', `${glassBlur}px`);
    root.style.setProperty('--glass-bg', `rgb(18 16 20 / ${glassOpacity}%)`);
    try {
      localStorage.setItem('homepage_accent_id', accentId);
      localStorage.setItem('homepage_glass_blur', String(glassBlur));
      localStorage.setItem('homepage_glass_opacity', String(glassOpacity));
    } catch {}
  }, [accentId, glassBlur, glassOpacity]);

  useEffect(() => {
    try {
      localStorage.setItem('homepage_wallpaper_id', currentBg.id);
    } catch {}
  }, [currentBg]);

  useEffect(() => {
    try {
      localStorage.setItem('homepage_custom_wallpapers', JSON.stringify(customWallpapers));
    } catch {}
  }, [customWallpapers]);

  // Disposition de la grille + pile d'annulation (Undo) + sync VPS
  const [serviceLayout, setServiceLayoutRaw] = useState(() =>
    restoreLayout(readJsonStorage('homepage_service_layout', null), SERVICE_CATEGORIES, INITIAL_SERVICES),
  );
  const [layoutHistory, setLayoutHistory] = useState([]);
  const [serverSyncState, setServerSyncState] = useState({ status: 'idle', message: '' });

  const setServiceLayout = useCallback(updater => {
    setServiceLayoutRaw(current => {
      const next = typeof updater === 'function' ? updater(current) : updater;
      if (!next || next === current) return current;
      setLayoutHistory(hist => [...hist.slice(-24), current]);
      setServerSyncState({ status: 'idle', message: '' });
      try {
        localStorage.setItem('homepage_service_layout', JSON.stringify(next));
        localStorage.setItem('homepage_service_layout_updated_at', new Date().toISOString());
      } catch {}
      return next;
    });
  }, []);

  const undoLayout = useCallback(() => {
    setLayoutHistory(hist => {
      if (!hist.length) return hist;
      const previous = hist[hist.length - 1];
      setServiceLayoutRaw(previous);
      setServerSyncState({ status: 'idle', message: '' });
      try {
        localStorage.setItem('homepage_service_layout', JSON.stringify(previous));
        localStorage.setItem('homepage_service_layout_updated_at', new Date().toISOString());
      } catch {}
      return hist.slice(0, -1);
    });
  }, []);

  // Synchronisation initiale avec la disposition publiee sur le VPS (si plus recente)
  useEffect(() => {
    let active = true;
    fetch('/api/layout', { cache: 'no-store' })
      .then(res => (res.ok ? res.json() : null))
      .then(data => {
        if (!active || !data?.layout) return;
        let localAt = null;
        let hasLocal = false;
        try {
          hasLocal = Boolean(localStorage.getItem('homepage_service_layout'));
          localAt = localStorage.getItem('homepage_service_layout_updated_at');
        } catch {}
        const serverTs = data.updatedAt ? Date.parse(data.updatedAt) : 0;
        const localTs = localAt ? Date.parse(localAt) : 0;
        if (!hasLocal || (Number.isFinite(serverTs) && serverTs > localTs)) {
          const restored = restoreLayout(data.layout, SERVICE_CATEGORIES, INITIAL_SERVICES);
          setServiceLayoutRaw(restored);
          try {
            localStorage.setItem('homepage_service_layout', JSON.stringify(restored));
            if (data.updatedAt) localStorage.setItem('homepage_service_layout_updated_at', data.updatedAt);
          } catch {}
        }
      })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  const publishLayoutToServer = useCallback(async () => {
    setServerSyncState({ status: 'saving', message: '' });
    try {
      const response = await fetch('/api/admin/layout', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-Dashboard-Action': 'layout',
        },
        body: JSON.stringify({ layout: serviceLayout }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Enregistrement impossible');
      try {
        if (data.updatedAt) localStorage.setItem('homepage_service_layout_updated_at', data.updatedAt);
      } catch {}
      setServerSyncState({ status: 'saved', message: 'Synchronisé sur le VPS pour tous tes appareils.' });
      setTimeout(() => setServerSyncState(s => (s.status === 'saved' ? { status: 'idle', message: '' } : s)), 3500);
    } catch (error) {
      setServerSyncState({ status: 'error', message: error.message || 'Échec de synchronisation.' });
    }
  }, [serviceLayout]);

  const resolvedCategories = useMemo(
    () => resolveCategories(serviceLayout, SERVICE_CATEGORIES),
    [serviceLayout],
  );

  const resetLayout = useCallback(() => {
    setServiceLayout(() => restoreLayout(null, SERVICE_CATEGORIES, INITIAL_SERVICES));
  }, [setServiceLayout]);

  const handleAddCategory = useCallback((label, iconId) => {
    setServiceLayout(curr => addCategory(curr, label, iconId));
  }, [setServiceLayout]);

  const handleApplyPreset = useCallback(presetId => {
    setServiceLayout(curr => applyLayoutPreset(curr, presetId, SERVICE_CATEGORIES, INITIAL_SERVICES));
  }, [setServiceLayout]);

  const handleImportJson = useCallback(parsed => {
    setServiceLayout(() => restoreLayout(parsed, SERVICE_CATEGORIES, INITIAL_SERVICES));
  }, [setServiceLayout]);

  const handleExportJson = useCallback(() => JSON.stringify(serviceLayout, null, 2), [serviceLayout]);

  const [collapsedCategories, setCollapsedCategories] = useState(() => {
    const saved = readJsonStorage('homepage_collapsed_categories', []);
    return Array.isArray(saved) ? saved : [];
  });
  useEffect(() => {
    try {
      localStorage.setItem('homepage_collapsed_categories', JSON.stringify(collapsedCategories));
    } catch {}
  }, [collapsedCategories]);

  const toggleCategory = useCallback(id => {
    setCollapsedCategories(current => (current.includes(id) ? current.filter(item => item !== id) : [...current, id]));
  }, []);

  const allCollapsed = resolvedCategories.length > 0 && resolvedCategories.every(c => collapsedCategories.includes(c.id));
  const toggleCollapseAll = useCallback(() => {
    setCollapsedCategories(allCollapsed ? [] : resolvedCategories.map(c => c.id));
  }, [allCollapsed, resolvedCategories]);

  // Favoris
  const [favorites, setFavorites] = useState(() => {
    const saved = readJsonStorage('homepage_service_favorites', []);
    return Array.isArray(saved)
      ? [...new Set(saved.filter(id => INITIAL_SERVICES.some(service => service.id === id)))]
      : [];
  });
  useEffect(() => {
    try {
      localStorage.setItem('homepage_service_favorites', JSON.stringify(favorites));
    } catch {}
  }, [favorites]);

  const toggleFavorite = useCallback(id => {
    setFavorites(current => (current.includes(id) ? current.filter(item => item !== id) : [...current, id]));
  }, []);

  // Raccourcis Web (editables et persistes)
  const [shortcuts, setShortcuts] = useState(() => {
    const saved = readJsonStorage('homepage_web_shortcuts', null);
    return Array.isArray(saved) && saved.length ? saved : DEFAULT_SHORTCUTS;
  });
  useEffect(() => {
    try {
      localStorage.setItem('homepage_web_shortcuts', JSON.stringify(shortcuts));
    } catch {}
  }, [shortcuts]);

  const addShortcut = useCallback(sc => setShortcuts(prev => [...prev, sc]), []);
  const removeShortcut = useCallback(id => setShortcuts(prev => prev.filter(s => s.id !== id)), []);
  const resetShortcuts = useCallback(() => setShortcuts(DEFAULT_SHORTCUTS), []);

  // Onglet actif du panneau droit
  const [activeRightWidget, setActiveRightWidget] = useState(() => {
    try {
      return localStorage.getItem('homepage_active_right_widget') || 'flux';
    } catch {
      return 'flux';
    }
  });
  const selectRightWidget = useCallback(widgetId => {
    setActiveRightWidget(widgetId);
    try {
      localStorage.setItem('homepage_active_right_widget', widgetId);
    } catch {}
  }, []);

  // Donnees temps reel
  const [services, setServices] = useState(() =>
    INITIAL_SERVICES.map(s => ({
      ...s,
      status: 'EN ATTENTE',
      ping: null,
      stats: (s.stats || []).map(st => ({ ...st, value: '—' })),
    })),
  );
  const [incidents, setIncidents] = useState([]);
  const [recentEvents, setRecentEvents] = useState([]);
  const [portfolioSeries, setPortfolioSeries] = useState([]);
  const [portfolioTimeframe, setPortfolioTimeframe] = useState('TOUT');
  const [portfolioStats, setPortfolioStats] = useState({ valeur: '—', perf: '—' });

  const [metrics, setMetrics] = useState({
    cpu: { value: '—', delta: 'Collecte…', raw: null, history: [] },
    ram: { value: '—', delta: 'Collecte…', percent: 0, raw: null, total: null, history: [] },
    disk: {
      value: '—',
      delta: 'Collecte…',
      percent: 0,
      system: { value: '—', delta: 'Collecte…', percent: 0 },
      media: { value: '—', delta: 'Collecte…', percent: 0, mounted: false },
    },
    net: { value: '—', delta: 'carretey-tristan.dev' },
    host: { value: '—', delta: 'Serveur', uptime: '—', release: '', loadAvg: null },
  });

  const loadLiveStats = useCallback(async () => {
    try {
      const res = await fetch('/api/live-stats', { signal: AbortSignal.timeout(30000), cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const payload = await res.json();

      if (Array.isArray(payload.incidents)) setIncidents(payload.incidents);
      if (Array.isArray(payload.recentHistory)) setRecentEvents(payload.recentHistory);

      if (payload.services) {
        setServices(prev =>
          prev.map(s => {
            const update = payload.services[s.id];
            if (!update) return s;
            return {
              ...s,
              ...update,
              adminDetails: update.adminDetails,
              ...(s.id === 'jellyfin' && { playback: update.playback }),
            };
          }),
        );

        if (payload.services.portfolio) {
          const p = payload.services.portfolio;
          if (Array.isArray(p.series)) {
            setPortfolioSeries(p.series);
          } else if (Array.isArray(p.history) && p.history.length > 0) {
            setPortfolioSeries(prev =>
              p.history.map((val, idx) => ({ d: prev[idx]?.d || '', v: typeof val === 'number' ? val : val.v })),
            );
          }
          if (Array.isArray(p.stats)) {
            const valStat = p.stats.find(st => st.label === 'VALEUR');
            const perfStat = p.stats.find(st => st.label === 'PERF');
            if (valStat || perfStat) {
              setPortfolioStats({
                valeur: valStat?.value || '—',
                perf: perfStat?.value || '—',
              });
            }
          }
        }
      }

      if (payload.system) {
        setMetrics(prev => {
          const rawCpu = payload.system.cpu?.raw ?? 0;
          const rawRam = payload.system.ram?.raw ?? 0;
          const cpuHist = Array.isArray(payload.system.cpu?.history) && payload.system.cpu.history.length > 0
            ? payload.system.cpu.history
            : [...(prev.cpu.history || []).slice(-1439), rawCpu];
          const ramHist = Array.isArray(payload.system.ram?.history) && payload.system.ram.history.length > 0
            ? payload.system.ram.history
            : [...(prev.ram.history || []).slice(-1439), rawRam];

          return {
            cpu: { ...payload.system.cpu, history: cpuHist },
            ram: { ...payload.system.ram, history: ramHist },
            disk: { ...(payload.system.disk || prev.disk) },
            net: { ...(payload.system.net || prev.net) },
            host: { ...(payload.system.host || prev.host) },
          };
        });
      }

      setLastUpdated(Date.now());
    } catch (err) {
      console.error('Erreur chargement stats live:', err);
      setServices(prev =>
        prev.map(s => ({
          ...s,
          status: 'NON VÉRIFIÉ',
          hasApiError: true,
          error: 'Serveur de statistiques injoignable',
        })),
      );
    }
  }, []);

  const handleManualRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await loadLiveStats();
    setTimeout(() => setIsRefreshing(false), 380);
  }, [loadLiveStats]);

  useEffect(() => {
    if (isAdmin) loadLiveStats();
    else {
      setPortfolioSeries([]);
      setPortfolioStats({ valeur: '—', perf: '—' });
    }
  }, [isAdmin, loadLiveStats]);

  useEffect(() => {
    loadLiveStats();
    const interval = setInterval(() => {
      if (!document.hidden) loadLiveStats();
    }, 30000);
    const onVisibility = () => {
      if (!document.hidden) loadLiveStats();
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [loadLiveStats]);

  // Raccourcis clavier globaux : Ctrl+K / '/', Ctrl+Z (mode organiser), Escape
  useEffect(() => {
    const onKeyDown = e => {
      const tag = document.activeElement?.tagName;
      const inField = tag === 'INPUT' || tag === 'TEXTAREA' || document.activeElement?.isContentEditable;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowPalette(v => !v);
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && organizing && !inField) {
        e.preventDefault();
        undoLayout();
        return;
      }
      if (e.key === '/' && !inField && !showThemeModal && !showJellyseerr) {
        e.preventDefault();
        setShowPalette(true);
        return;
      }
      if (e.key === 'Escape') {
        setShowThemeModal(false);
        setShowPalette(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showThemeModal, showJellyseerr, organizing, undoLayout]);

  const hiddenServices = useMemo(() => {
    const set = new Set(serviceLayout.hidden || []);
    return services.filter(s => set.has(s.id));
  }, [services, serviceLayout.hidden]);

  const unhideService = useCallback(id => {
    setServiceLayout(curr => toggleHiddenService(curr, id));
  }, [setServiceLayout]);

  const unhideAllServices = useCallback(() => {
    setServiceLayout(curr => {
      if (!curr.hidden?.length) return curr;
      const next = { ...curr };
      delete next.hidden;
      return next;
    });
  }, [setServiceLayout]);

  // Filtrage des services dans la grille
  const issueCount = useMemo(() => services.filter(s => !isVerifiedOnline(s)).length, [services]);
  const visibleServiceIds = useMemo(() => {
    const q = serviceQuery.trim().toLowerCase();
    if (serviceFilter === 'all' && !q) return null;
    const ids = new Set();
    for (const s of services) {
      const online = isVerifiedOnline(s);
      if (serviceFilter === 'online' && !online) continue;
      if (serviceFilter === 'issues' && online) continue;
      if (q && !`${s.name} ${s.subtitle} ${s.category} ${s.id}`.toLowerCase().includes(q)) continue;
      ids.add(s.id);
    }
    return ids;
  }, [services, serviceFilter, serviceQuery]);

  const addCustomWallpaper = useCallback(url => {
    const safeUrl = safeCssUrl(url);
    if (!safeUrl) return;
    const customPreset = {
      id: `custom-${Date.now()}`,
      name: 'Fond personnalisé',
      tag: 'Perso',
      custom: true,
      url: safeUrl,
      brightness: '0.62',
      tint: 'from-stone-950/65 via-[#0e0c14]/45 to-stone-950/75',
      radial: 'radial-gradient(ellipse at top left, rgba(255,255,255,0.06), transparent 55%), radial-gradient(ellipse at bottom right, rgba(168,85,247,0.08), transparent 55%)',
    };
    setCustomWallpapers(prev => [customPreset, ...prev]);
    setBgId(customPreset.id);
  }, []);

  const removeCustomWallpaper = useCallback(id => {
    setCustomWallpapers(prev => prev.filter(w => w.id !== id));
    setBgId(curr => (curr === id ? 'mesh-obsidian' : curr));
  }, []);

  const renderDetails = useCallback(
    (service, incident) => <ServiceDetails service={service} incident={incident} />,
    [],
  );

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden font-sans text-stone-100 selection:bg-amber-500/30 selection:text-amber-100">
      {/* ARRIERE-PLAN */}
      {currentBg.kind === 'mesh' || !safeCssUrl(currentBg.url) ? (
        <div className={`pointer-events-none fixed inset-0 transition-all duration-700 ${currentBg.meshClass || 'bg-mesh-obsidian'}`} />
      ) : (
        <>
          <div
            className="pointer-events-none fixed inset-0 bg-cover bg-center transition-[background-image] duration-700 ease-in-out"
            style={{
              backgroundImage: `url("${safeCssUrl(currentBg.url)}")`,
              filter: `brightness(${currentBg.brightness || '0.62'})`,
            }}
          />
          <div className={`pointer-events-none fixed inset-0 bg-gradient-to-br ${currentBg.tint || 'from-stone-950/70 via-[#0e0c14]/50 to-stone-950/75'}`} />
          {currentBg.radial && (
            <div className="pointer-events-none fixed inset-0" style={{ background: currentBg.radial }} />
          )}
        </>
      )}
      <div className="noise-overlay pointer-events-none fixed inset-0" aria-hidden="true" />

      {/* CONTENEUR PRINCIPAL */}
      <div className="relative z-10 mx-auto flex w-full max-w-[2100px] flex-col gap-3.5 px-3 py-3.5 sm:gap-4 sm:px-5 sm:py-5 xl:px-7">
        {/* 1. BARRE DE COMMANDE */}
        <CommandBar
          services={services}
          isAdmin={isAdmin}
          onSession={setIsAdmin}
          adminOpenTrigger={adminOpenTrigger}
          organizing={organizing}
          onToggleOrganizing={() => setOrganizing(v => !v)}
          onOpenPalette={() => setShowPalette(true)}
          onOpenTheme={() => setShowThemeModal(true)}
          onRefresh={handleManualRefresh}
          isRefreshing={isRefreshing}
          lastUpdated={lastUpdated}
        />

        {/* 2. BANDEAU DE TELEMETRIE */}
        <TelemetryStrip
          metrics={metrics}
          isAdmin={isAdmin}
          portfolioSeries={portfolioSeries}
          portfolioStats={portfolioStats}
          portfolioTimeframe={portfolioTimeframe}
          setPortfolioTimeframe={setPortfolioTimeframe}
          onOpenAdminLogin={() => setAdminOpenTrigger(n => n + 1)}
        />

        {/* 3. DOCK HORIZONTAL DES FAVORIS */}
        <FavoritesBar
          services={services}
          favorites={favorites}
          toggleFavorite={toggleFavorite}
          isAdmin={isAdmin}
          organizing={organizing}
          incidents={incidents}
          serviceLayout={serviceLayout}
          categories={resolvedCategories}
          onExpandCategory={catId => setCollapsedCategories(curr => curr.filter(id => id !== catId))}
          renderServiceDetails={renderDetails}
          hasServiceDetails={hasServiceDetails}
        />

        {/* 4. ESPACE PRINCIPAL : SERVICES + PANNEAU LATERAL */}
        <div className="grid min-w-0 grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_20.5rem]">
          <main className="glass-panel min-w-0 w-full rounded-3xl p-3.5 sm:p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-base font-semibold tracking-tight text-white sm:text-lg">
                  Services & Infrastructure
                </h1>
                <p className="mt-0.5 text-xs text-stone-400">
                  Conteneurs Docker auto-hébergés et télémétrie en direct
                </p>
              </div>

              {!organizing && (
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-stone-500" aria-hidden="true" />
                    <input
                      type="text"
                      value={serviceQuery}
                      onChange={e => setServiceQuery(e.target.value)}
                      placeholder="Filtrer…"
                      aria-label="Filtrer les services"
                      className="h-8 w-36 rounded-xl border border-white/10 bg-black/30 pl-8 pr-7 text-xs text-stone-100 placeholder-stone-500 transition-all focus:w-48 focus:border-white/25 focus:outline-none"
                    />
                    {serviceQuery && (
                      <button
                        type="button"
                        onClick={() => setServiceQuery('')}
                        aria-label="Effacer le filtre"
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-stone-400 hover:text-white"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-0.5 rounded-xl border border-white/10 bg-black/30 p-0.5 text-[11px]">
                    {[
                      { id: 'all', label: 'Tous' },
                      { id: 'online', label: 'En ligne' },
                      { id: 'issues', label: issueCount ? `Alertes (${issueCount})` : 'Alertes' },
                    ].map(tab => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setServiceFilter(tab.id)}
                        className={`rounded-lg px-2.5 py-1 font-medium transition-colors ${
                          serviceFilter === tab.id
                            ? 'bg-white/14 text-white'
                            : 'text-stone-400 hover:text-stone-200'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {organizing && (
              <OrganizeToolbar
                isAdmin={isAdmin}
                undoCount={layoutHistory.length}
                onUndo={undoLayout}
                onAddCategory={handleAddCategory}
                onApplyPreset={handleApplyPreset}
                allCollapsed={allCollapsed}
                onToggleCollapseAll={toggleCollapseAll}
                hiddenServices={hiddenServices}
                onUnhideService={unhideService}
                onUnhideAll={unhideAllServices}
                onResetLayout={resetLayout}
                onExportJson={handleExportJson}
                onImportJson={handleImportJson}
                onSaveServer={publishLayoutToServer}
                serverSyncState={serverSyncState}
                onDone={() => setOrganizing(false)}
              />
            )}

            <ServiceGrid
              categories={resolvedCategories}
              defaultCategories={SERVICE_CATEGORIES}
              services={services}
              visibleServiceIds={visibleServiceIds}
              layout={serviceLayout}
              setLayout={setServiceLayout}
              organizing={organizing}
              collapsed={collapsedCategories}
              toggleCategory={toggleCategory}
              renderCard={(service, moveHandle, cardWidth) => (
                <ServiceCard
                  service={service}
                  isAdmin={isAdmin}
                  organizing={organizing}
                  moveHandle={moveHandle}
                  cardSize={cardWidth}
                  incident={incidents.find(entry => entry.service === service.id)}
                  openRequests={service.id === 'jellyseerr' ? () => setShowJellyseerr(true) : undefined}
                  isFavorite={favorites.includes(service.id)}
                  onToggleFavorite={toggleFavorite}
                  mediaDiskPercent={metrics.disk?.media?.percent}
                />
              )}
            />
          </main>

          <RightPanel
            metrics={metrics}
            services={services}
            incidents={incidents}
            recentEvents={recentEvents}
            isAdmin={isAdmin}
            activeWidget={activeRightWidget}
            onSelectWidget={selectRightWidget}
            shortcuts={shortcuts}
            onAddShortcut={addShortcut}
            onRemoveShortcut={removeShortcut}
            onResetShortcuts={resetShortcuts}
            onRefresh={handleManualRefresh}
            isRefreshing={isRefreshing}
          />
        </div>
      </div>

      {/* MODALES */}
      {isAdmin && showJellyseerr && (
        <JellyseerrRequests onClose={() => setShowJellyseerr(false)} onRefresh={loadLiveStats} />
      )}

      <CommandPalette
        open={showPalette}
        onClose={() => setShowPalette(false)}
        services={services}
        shortcuts={shortcuts}
        isAdmin={isAdmin}
        organizing={organizing}
        onRefresh={handleManualRefresh}
        onOpenTheme={() => setShowThemeModal(true)}
        onToggleOrganizing={() => setOrganizing(v => !v)}
        onResetLayout={resetLayout}
        onOpenJellyseerr={() => setShowJellyseerr(true)}
        onOpenAdminLogin={() => setAdminOpenTrigger(n => n + 1)}
        onSelectWidget={selectRightWidget}
      />

      <ThemeModal
        open={showThemeModal}
        onClose={() => setShowThemeModal(false)}
        wallpapers={allWallpapers}
        currentBgId={currentBg.id}
        onSelectWallpaper={setBgId}
        onAddCustomWallpaper={addCustomWallpaper}
        onRemoveCustomWallpaper={removeCustomWallpaper}
        accentId={accentId}
        onSelectAccent={setAccentId}
        glassBlur={glassBlur}
        onChangeGlassBlur={setGlassBlur}
        glassOpacity={glassOpacity}
        onChangeGlassOpacity={setGlassOpacity}
      />
    </div>
  );
}
