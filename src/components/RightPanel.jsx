import React, { useState } from 'react';
import {
  Activity,
  ArrowDown,
  ArrowUp,
  Bookmark,
  Box,
  Check,
  Clock,
  Copy,
  ExternalLink,
  FileText,
  Flame,
  Globe,
  Lock,
  Play,
  Plus,
  RefreshCw,
  Server,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Wifi,
  X,
} from 'lucide-react';
import AdminHover from '../AdminHover.jsx';
import {
  checkDate,
  detailDate,
  incidentDuration,
  isVerifiedOnline,
  resolveShortcutBrand,
  serviceHref,
  SHORTCUT_ICONS,
} from '../data/presets.jsx';

const WIDGET_TABS = [
  { id: 'flux', label: 'Flux', icon: Flame, title: 'Activité récente' },
  { id: 'incidents', label: 'Pannes', icon: Clock, title: 'Historique des pannes' },
  { id: 'docker', label: 'Services', icon: Box, title: 'État des conteneurs' },
  { id: 'reseau', label: 'Réseau', icon: Wifi, title: 'Débit & Tunnel VPN' },
  { id: 'notes', label: 'Notes', icon: FileText, title: 'Pense-bête rapide' },
];

export default function RightPanel({
  metrics,
  services,
  incidents,
  recentEvents,
  isAdmin,
  activeWidget,
  onSelectWidget,
  shortcuts,
  onAddShortcut,
  onRemoveShortcut,
  onResetShortcuts,
  onRefresh,
  isRefreshing,
}) {
  const [addingShortcut, setAddingShortcut] = useState(false);
  const [editingShortcuts, setEditingShortcuts] = useState(false);
  const [scName, setScName] = useState('');
  const [scUrl, setScUrl] = useState('');
  const [scError, setScError] = useState('');

  const [memoNote, setMemoNote] = useState(() => {
    try {
      const saved = localStorage.getItem('homelab_memo_note');
      if (saved !== null) return saved;
    } catch {}
    return 'Pense-bête Homelab :\n- Backup Rclone GDrive : 03h00\n- Portainer : https://portainer.carretey-tristan.dev\n- VPS : ssh vps';
  });
  const [copiedMemo, setCopiedMemo] = useState(false);
  const [confirmClearMemo, setConfirmClearMemo] = useState(false);

  const onlineCount = services.filter(isVerifiedOnline).length;
  const activeIncidents = incidents.filter(inc => !inc.endedAt);
  const degraded = activeIncidents.length > 0 || services.some(s => s.status === 'INDISPONIBLE');

  const qbit = services.find(s => s.id === 'qbittorrent');
  const gluetun = services.find(s => s.id === 'gluetun');
  const jellyfin = services.find(s => s.id === 'jellyfin');
  const gluetunOnline = gluetun ? isVerifiedOnline(gluetun) : false;
  const gluetunDown = gluetun?.status === 'INDISPONIBLE';

  const qbitStat = label => qbit?.stats?.find(st => st.label === label)?.value || '—';
  const loadAvgFull = Array.isArray(metrics.host?.loadAvg) && metrics.host.loadAvg.length === 3
    ? metrics.host.loadAvg.map(n => n.toFixed(2)).join(' · ')
    : null;
  const loadAvg = Array.isArray(metrics.host?.loadAvg) && metrics.host.loadAvg.length === 3
    ? metrics.host.loadAvg.map(n => n.toFixed(1)).join(' · ')
    : null;

  const activeConfig = WIDGET_TABS.find(t => t.id === activeWidget) || WIDGET_TABS[0];
  const ActiveIcon = activeConfig.icon;

  function handleMemoChange(e) {
    const val = e.target.value;
    setMemoNote(val);
    setConfirmClearMemo(false);
    try {
      localStorage.setItem('homelab_memo_note', val);
    } catch {}
  }

  function copyMemo() {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(memoNote);
    setCopiedMemo(true);
    setTimeout(() => setCopiedMemo(false), 1800);
  }

  function submitShortcut(e) {
    e.preventDefault();
    const cleanName = scName.trim();
    let cleanUrl = scUrl.trim();
    if (!cleanName || !cleanUrl) {
      setScError('Renseigne un nom et une URL.');
      return;
    }
    if (!/^https?:\/\//i.test(cleanUrl)) cleanUrl = `https://${cleanUrl}`;
    try {
      const parsed = new URL(cleanUrl);
      if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error('bad');
    } catch {
      setScError('URL invalide.');
      return;
    }
    onAddShortcut({ id: `custom-${Date.now()}`, name: cleanName, category: 'Perso', url: cleanUrl });
    setScName('');
    setScUrl('');
    setScError('');
    setAddingShortcut(false);
  }

  return (
    <aside className="glass-panel flex w-full min-w-0 flex-col gap-4 rounded-3xl p-4 sm:p-5">
      {/* 1. SANTE VPS (100% donnees reelles) */}
      <div>
        <div className="flex items-start justify-between gap-2 pb-3 border-b border-white/10">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl border ${
              degraded
                ? 'border-rose-400/25 bg-rose-500/15 text-rose-300'
                : 'border-emerald-400/25 bg-emerald-500/15 text-emerald-300'
            }`}>
              <Activity className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-white">Santé Serveur</h2>
              <p className="truncate font-mono text-[10px] text-stone-400">
                {metrics.host?.delta || 'Serveur'}{metrics.host?.release ? ` · ${metrics.host.release.split('-')[0]}` : ''}
              </p>
            </div>
          </div>
          <span className={`shrink-0 rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold ${
            degraded
              ? 'border-rose-400/30 bg-rose-500/15 text-rose-300'
              : 'border-emerald-400/25 bg-emerald-500/12 text-emerald-300'
          }`}>
            {activeIncidents.length ? `${activeIncidents.length} ${activeIncidents.length > 1 ? 'PANNES' : 'PANNE'}` : degraded ? 'ALERTE' : 'NOMINAL'}
          </span>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2.5">
            <p className="font-mono text-[9px] uppercase tracking-wider text-stone-500">Uptime</p>
            <p className="mt-0.5 truncate font-mono text-xs font-semibold text-white tabular-nums">
              {metrics.host?.uptime || '—'}
            </p>
          </div>
          <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2.5">
            <p className="font-mono text-[9px] uppercase tracking-wider text-stone-500">
              {loadAvg ? 'Charge (1·5·15m)' : 'Capacité'}
            </p>
            <p className="mt-0.5 truncate font-mono text-xs font-semibold text-white tabular-nums" title={loadAvgFull || undefined}>
              {loadAvg || metrics.host?.value || '—'}
            </p>
          </div>
        </div>

        <div className="mt-2 flex items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-xs">
          <span className="flex items-center gap-2 text-stone-300">
            <Server className="h-3.5 w-3.5 text-stone-400" aria-hidden="true" />
            <span>Disponibilité live</span>
          </span>
          <span className="font-mono text-xs font-semibold tabular-nums text-white">
            {services.length ? Math.round((onlineCount / services.length) * 100) : 0}%
            <span className="ml-1 text-[10px] font-normal text-stone-400">({onlineCount}/{services.length})</span>
          </span>
        </div>
      </div>

      {/* 2. RACCOURCIS WEB (editables) */}
      <div className="border-t border-white/10 pt-3.5">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-stone-400">
            <Bookmark className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
            <span>Raccourcis Web</span>
          </p>
          <div className="flex items-center gap-1">
            {editingShortcuts && onResetShortcuts && (
              <button
                type="button"
                onClick={() => { onResetShortcuts(); setEditingShortcuts(false); }}
                className="rounded-lg px-2 py-0.5 text-[10px] font-medium text-stone-400 transition-colors hover:bg-white/10 hover:text-stone-200"
              >
                Défaut
              </button>
            )}
            <button
              type="button"
              onClick={() => { setEditingShortcuts(v => !v); setAddingShortcut(false); }}
              className={`rounded-lg px-2 py-0.5 text-[10px] font-medium transition-colors ${
                editingShortcuts ? 'bg-amber-400/20 text-amber-200' : 'text-stone-400 hover:bg-white/10 hover:text-stone-200'
              }`}
            >
              {editingShortcuts ? 'OK' : 'Éditer'}
            </button>
            <button
              type="button"
              onClick={() => { setAddingShortcut(v => !v); setEditingShortcuts(false); setScError(''); }}
              title="Ajouter un raccourci"
              aria-label="Ajouter un raccourci"
              className="grid h-6 w-6 place-items-center rounded-lg border border-white/10 bg-white/[0.04] text-stone-300 transition-colors hover:bg-white/12 hover:text-white"
            >
              {addingShortcut ? <X className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
            </button>
          </div>
        </div>

        {addingShortcut && (
          <form onSubmit={submitShortcut} className="mb-2.5 space-y-2 rounded-xl border border-white/12 bg-black/35 p-2.5">
            <input
              type="text"
              placeholder="Nom (ex. GitHub)"
              value={scName}
              onChange={e => setScName(e.target.value)}
              className="w-full rounded-lg border border-white/12 bg-white/[0.05] px-2.5 py-1.5 text-xs text-white placeholder-stone-500 focus:border-amber-400/50 focus:outline-none"
            />
            <input
              type="text"
              placeholder="https://github.com"
              value={scUrl}
              onChange={e => setScUrl(e.target.value)}
              className="w-full rounded-lg border border-white/12 bg-white/[0.05] px-2.5 py-1.5 font-mono text-xs text-white placeholder-stone-500 focus:border-amber-400/50 focus:outline-none"
            />
            {scError && <p className="text-[11px] text-rose-300">{scError}</p>}
            <button type="submit" className="accent-solid w-full rounded-lg py-1.5 text-xs font-semibold">
              Ajouter
            </button>
          </form>
        )}

        <div className="grid grid-cols-4 gap-1.5">
          {shortcuts.map(sc => {
            const brand = resolveShortcutBrand(sc);
            const presetIcon = brand ? SHORTCUT_ICONS[brand] : null;
            return (
              <div key={sc.id} className="relative">
                <a
                  href={sc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={`${sc.name}${sc.category ? ` · ${sc.category}` : ''}`}
                  className="group flex flex-col items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.03] p-2 text-center transition-all hover:border-white/20 hover:bg-white/[0.08]"
                >
                  <div className={`mb-1 grid h-7 w-7 place-items-center rounded-lg border transition-transform group-hover:scale-105 ${
                    presetIcon ? presetIcon.bg : 'border-white/15 bg-white/[0.07] text-stone-200'
                  }`}>
                    {presetIcon ? presetIcon.svg : <Globe className="h-3.5 w-3.5" aria-hidden="true" />}
                  </div>
                  <span className="max-w-full truncate text-[10px] font-medium text-stone-300 group-hover:text-white">
                    {sc.name}
                  </span>
                </a>
                {editingShortcuts && (
                  <button
                    type="button"
                    onClick={() => onRemoveShortcut(sc.id)}
                    aria-label={`Supprimer ${sc.name}`}
                    className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full border border-rose-400/50 bg-stone-950 text-rose-300 hover:bg-rose-500 hover:text-white"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. WIDGET MULTIFONCTIONS (donnees 100% reelles) */}
      <div className="flex flex-col gap-2.5 border-t border-white/10 pt-3.5">
        <div className="flex items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-stone-300">
            <ActiveIcon className="h-3.5 w-3.5" style={{ color: 'var(--accent-strong)' }} aria-hidden="true" />
            <span>{activeConfig.title}</span>
          </p>
        </div>

        <div className="grid grid-cols-5 gap-1 rounded-xl border border-white/10 bg-black/35 p-1">
          {WIDGET_TABS.map(tab => {
            const IconComp = tab.icon;
            const isActive = activeWidget === tab.id;
            const hasAlert = tab.id === 'incidents' && activeIncidents.length > 0;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectWidget(tab.id)}
                className={`relative flex flex-col items-center justify-center gap-0.5 rounded-lg py-1.5 text-[9px] font-semibold transition-all ${
                  isActive ? 'accent-solid shadow-sm' : 'text-stone-400 hover:bg-white/[0.06] hover:text-white'
                }`}
              >
                <IconComp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{tab.label}</span>
                {hasAlert && !isActive && (
                  <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-rose-400" />
                )}
              </button>
            );
          })}
        </div>

        {/* TAB: FLUX */}
        {activeWidget === 'flux' && isAdmin && (
          <div className="flex max-h-72 flex-col gap-2 overflow-y-auto pr-0.5">
            {Array.isArray(jellyfin?.playback) && jellyfin.playback.length > 0 && (
              <div className="rounded-xl border border-violet-400/25 bg-violet-500/10 p-2.5 text-xs">
                <p className="mb-1 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-violet-300">
                  <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                  <span>En lecture sur Jellyfin ({jellyfin.playback.length})</span>
                </p>
                {jellyfin.playback.slice(0, 2).map((stream, i) => (
                  <p key={i} className="truncate text-[11px] text-stone-200">
                    {stream.series ? `${stream.series} · ` : ''}{stream.title}
                    <span className="text-stone-400"> ({stream.user || 'Utilisateur'})</span>
                  </p>
                ))}
              </div>
            )}
            {!recentEvents.length && (
              <p className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 text-xs text-stone-400">
                Aucune activité récente sur Radarr ou Sonarr.
              </p>
            )}
            {recentEvents.map(ev => (
              <div
                key={ev.id}
                className="rounded-xl border border-white/[0.07] bg-white/[0.03] p-2.5 transition-colors hover:bg-white/[0.06]"
              >
                <div className="mb-1 flex items-center justify-between gap-2 text-[11px]">
                  <span className="flex min-w-0 items-center gap-1.5 font-semibold text-stone-200">
                    <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${ev.dotColor || 'bg-emerald-400'}`} />
                    <span className="truncate">{ev.service}</span>
                  </span>
                  <AdminHover
                    className="shrink-0 cursor-help font-mono text-[10px] text-stone-400 focus-visible:outline-amber-300"
                    aria-label={`Détails de l’événement ${ev.service}`}
                    details={
                      <>
                        <p className="font-semibold text-white">{detailDate(ev.date) || ev.time}</p>
                        {ev.action && <p className="text-amber-200">{ev.action}</p>}
                        <p className="mt-1">{ev.event}</p>
                      </>
                    }
                  >
                    {ev.time}
                  </AdminHover>
                </div>
                <p className="line-clamp-2 text-[11px] leading-snug text-stone-300">{ev.event}</p>
                {ev.badge && ev.badge !== '—' && (
                  <span className={`mt-1.5 inline-block rounded border px-1.5 py-0.5 font-mono text-[9px] ${ev.badgeColor || 'border-white/10 bg-white/[0.06] text-stone-300'}`}>
                    {ev.badge}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}

        {activeWidget === 'flux' && !isAdmin && (
          <ul className="max-h-72 space-y-1.5 overflow-y-auto pr-0.5 text-xs">
            {services.map(service => {
              const online = isVerifiedOnline(service);
              const down = service.status === 'INDISPONIBLE';
              return (
                <li key={service.id} className="flex items-center justify-between gap-2 rounded-xl border border-white/[0.06] bg-white/[0.03] px-3 py-2">
                  <span className="truncate text-stone-200">{service.name}</span>
                  <div className="flex shrink-0 items-center gap-2 font-mono text-[10px] tabular-nums">
                    {service.ping != null && <span className="text-stone-500">{service.ping} ms</span>}
                    <span className={online ? 'text-emerald-300' : down ? 'text-rose-300' : 'text-stone-400'}>
                      {online ? 'En ligne' : down ? 'Hors ligne' : 'Attente'}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        {/* TAB: PANNES */}
        {activeWidget === 'incidents' && (
          <div className="max-h-72 space-y-2 overflow-y-auto pr-0.5 text-xs">
            {!incidents.length && (
              <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/[0.06] p-3 text-emerald-200/90">
                Aucune panne enregistrée depuis le début du suivi.
              </div>
            )}
            {incidents.map(incident => (
              <div key={incident.service + incident.startedAt} className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-stone-100">
                    {services.find(s => s.id === incident.service)?.name || incident.service}
                  </span>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    incident.endedAt ? 'bg-emerald-500/15 text-emerald-300' : 'bg-rose-500/15 text-rose-300'
                  }`}>
                    {incident.endedAt ? 'Rétabli' : 'En cours'}
                  </span>
                </div>
                <p className="mt-1 font-mono text-[10px] text-stone-400">
                  Début : {checkDate.format(new Date(incident.startedAt))}
                </p>
                {incident.endedAt && (
                  <p className="font-mono text-[10px] text-stone-400">
                    Fin : {checkDate.format(new Date(incident.endedAt))}
                  </p>
                )}
                <p className="mt-1 text-[11px] font-medium text-stone-200">Durée : {incidentDuration(incident)}</p>
              </div>
            ))}
          </div>
        )}

        {/* TAB: SERVICES / CONTENEURS (100% temps reel, aucun ping invente) */}
        {activeWidget === 'docker' && (
          <div className="flex max-h-72 flex-col gap-1.5 overflow-y-auto pr-0.5">
            {services.map(service => {
              const online = isVerifiedOnline(service);
              const down = service.status === 'INDISPONIBLE';
              const href = serviceHref(service, isAdmin);
              return (
                <div
                  key={service.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-white/[0.07] bg-white/[0.03] px-2.5 py-2 transition-colors hover:bg-white/[0.06]"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full ${
                        down
                          ? 'bg-rose-400 shadow-[0_0_8px_rgba(251,113,133,0.8)]'
                          : online
                            ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.75)]'
                            : 'bg-stone-500'
                      }`}
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-xs font-semibold text-stone-200">{service.name}</span>
                        {service.port && (
                          <span className="rounded border border-white/10 bg-white/[0.05] px-1 font-mono text-[9px] text-stone-400">
                            :{service.port}
                          </span>
                        )}
                      </div>
                      <p className="truncate text-[10px] text-stone-400">{service.subtitle}</p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <span className="font-mono text-[10px] text-stone-400 tabular-nums">
                      {service.ping != null ? `${service.ping}ms` : online ? 'OK' : down ? 'ERR' : '-'}
                    </span>
                    {href && (
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={`Ouvrir ${service.name}`}
                        className="grid h-6 w-6 place-items-center rounded-md bg-white/[0.06] text-stone-400 transition-colors hover:bg-white/15 hover:text-white"
                      >
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* TAB: RESEAU & VPN (100% relie a qBittorrent et Gluetun) */}
        {activeWidget === 'reseau' && (
          <div className="flex flex-col gap-2">
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-2.5">
                <span className="flex items-center gap-1 font-mono text-[10px] uppercase text-sky-400">
                  <ArrowDown className="h-3 w-3" aria-hidden="true" />
                  <span>Download</span>
                </span>
                <p className="mt-1 truncate font-mono text-sm font-bold text-white tabular-nums">
                  {qbitStat('DOWNLOAD')}
                </p>
                <p className="mt-0.5 font-mono text-[9px] text-stone-500">qBittorrent</p>
              </div>
              <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-2.5">
                <span className="flex items-center gap-1 font-mono text-[10px] uppercase text-emerald-400">
                  <ArrowUp className="h-3 w-3" aria-hidden="true" />
                  <span>Upload</span>
                </span>
                <p className="mt-1 truncate font-mono text-sm font-bold text-white tabular-nums">
                  {qbitStat('UPLOAD')}
                </p>
                <p className="mt-0.5 font-mono text-[9px] text-stone-500">qBittorrent</p>
              </div>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-xs">
              <span className="text-stone-300">Torrents</span>
              <div className="flex items-center gap-1.5 font-mono text-[10px] tabular-nums">
                <span className="rounded border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-emerald-300">
                  {qbitStat('SEED')} terminés
                </span>
                <span className="rounded border border-white/10 bg-white/[0.05] px-2 py-0.5 text-stone-300">
                  {qbitStat('LEECH')} actifs
                </span>
              </div>
            </div>

            <div className={`rounded-xl border p-3 ${
              gluetunDown
                ? 'border-rose-500/30 bg-rose-500/[0.07]'
                : gluetunOnline
                  ? 'border-emerald-500/25 bg-emerald-500/[0.05]'
                  : 'border-white/[0.08] bg-white/[0.03]'
            }`}>
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="flex items-center gap-1.5 font-semibold text-stone-100">
                  <Lock className={`h-3.5 w-3.5 ${gluetunDown ? 'text-rose-400' : gluetunOnline ? 'text-emerald-400' : 'text-stone-400'}`} aria-hidden="true" />
                  <span>Gluetun (Proton VPN)</span>
                </span>
                <span className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold ${
                  gluetunDown
                    ? 'border-rose-400/30 bg-rose-500/15 text-rose-300'
                    : gluetunOnline
                      ? 'border-emerald-400/30 bg-emerald-500/15 text-emerald-300'
                      : 'border-white/10 bg-white/[0.05] text-stone-400'
                }`}>
                  {gluetunDown ? 'HORS LIGNE' : gluetunOnline ? 'ACTIF' : 'NON VÉRIFIÉ'}
                </span>
              </div>
              <p className="mt-2 flex items-center gap-1.5 text-[11px] text-stone-300">
                {gluetunDown ? (
                  <>
                    <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-rose-400" aria-hidden="true" />
                    <span>{gluetun?.error || 'Conteneur VPN injoignable.'}</span>
                  </>
                ) : gluetunOnline ? (
                  <>
                    <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-400" aria-hidden="true" />
                    <span>Conteneur sain · trafic torrent encapsulé.</span>
                  </>
                ) : (
                  <span className="text-stone-400">En attente de la sonde Docker locale.</span>
                )}
              </p>
            </div>
          </div>
        )}

        {/* TAB: NOTES */}
        {activeWidget === 'notes' && (
          <div className="flex flex-col gap-2">
            <textarea
              value={memoNote}
              onChange={handleMemoChange}
              placeholder="Commandes Docker, rappels, notes Homelab…"
              rows={6}
              className="w-full resize-none rounded-xl border border-white/10 bg-black/35 p-3 font-mono text-xs leading-relaxed text-stone-200 placeholder-stone-500 transition-colors focus:border-amber-400/50 focus:outline-none"
            />
            <div className="flex items-center justify-between font-mono text-[10px] text-stone-400">
              <span>{memoNote.length} car. · enregistré</span>
              <div className="flex items-center gap-1.5">
                {confirmClearMemo ? (
                  <button
                    type="button"
                    onClick={() => {
                      setMemoNote('');
                      setConfirmClearMemo(false);
                      try { localStorage.removeItem('homelab_memo_note'); } catch {}
                    }}
                    className="rounded-md border border-rose-400/40 bg-rose-500/20 px-2 py-0.5 text-rose-200 hover:bg-rose-500/30"
                  >
                    Confirmer
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmClearMemo(true)}
                    disabled={!memoNote}
                    title="Effacer la note"
                    className="rounded-md bg-white/[0.05] p-1 text-stone-400 transition-colors hover:bg-white/15 hover:text-rose-300 disabled:opacity-35"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={copyMemo}
                  className="flex items-center gap-1 rounded-md bg-white/[0.08] px-2 py-0.5 text-stone-200 transition-colors hover:bg-white/18"
                >
                  {copiedMemo ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                  <span>{copiedMemo ? 'Copié' : 'Copier'}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 4. ACTIONS RAPIDES */}
      <div className="flex items-center gap-2 border-t border-white/10 pt-3">
        <button
          type="button"
          onClick={onRefresh}
          className="group flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-3 py-2 text-xs font-medium text-stone-200 transition-all hover:border-white/20 hover:bg-white/[0.10] hover:text-white"
        >
          <RefreshCw className={`h-3.5 w-3.5 text-emerald-400 transition-transform duration-500 group-hover:rotate-180 ${isRefreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>Actualiser les flux</span>
        </button>

        <a
          href="https://portainer.carretey-tristan.dev"
          target="_blank"
          rel="noopener noreferrer"
          title="Ouvrir Portainer"
          className="flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.05] px-3 py-2 text-xs font-medium text-stone-300 transition-all hover:border-white/20 hover:bg-white/[0.10] hover:text-white"
        >
          <Server className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
          <ExternalLink className="h-3 w-3 text-stone-400" aria-hidden="true" />
        </a>
      </div>
    </aside>
  );
}
