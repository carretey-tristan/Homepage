import React, { useEffect, useState } from 'react';
import { GripVertical, Palette, RefreshCw, Search } from 'lucide-react';
import AdminAccess from '../AdminAccess.jsx';
import AdminHover from '../AdminHover.jsx';
import { formatRelativeSeconds, isVerifiedOnline, serviceStatus } from '../data/presets.jsx';

const timeFormat = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit' });
const dateFormat = new Intl.DateTimeFormat('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });

export default function CommandBar({
  services,
  isAdmin,
  onSession,
  adminOpenTrigger,
  organizing,
  onToggleOrganizing,
  onOpenPalette,
  onOpenTheme,
  onRefresh,
  isRefreshing,
  lastUpdated,
}) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 5000);
    return () => clearInterval(timer);
  }, []);

  const onlineCount = services.filter(isVerifiedOnline).length;
  const problems = services.filter(s => !isVerifiedOnline(s));
  const degraded = problems.some(s => s.status === 'INDISPONIBLE');
  const allOnline = onlineCount === services.length && services.length > 0;

  const statusPillClass = `inline-flex h-8 items-center gap-2 rounded-full border px-3 text-xs font-medium tabular-nums transition-colors ${
    degraded
      ? 'border-rose-400/35 bg-rose-500/12 text-rose-200'
      : allOnline
        ? 'border-emerald-400/30 bg-emerald-500/12 text-emerald-200'
        : 'border-white/12 bg-white/[0.05] text-stone-300'
  }`;

  const statusContent = (
    <>
      <span
        className={`h-2 w-2 rounded-full ${
          degraded
            ? 'bg-rose-400 shadow-[0_0_8px_rgba(251,113,133,0.9)]'
            : allOnline
              ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]'
              : 'bg-amber-300'
        }`}
      />
      <span>{onlineCount}/{services.length} en ligne</span>
    </>
  );

  return (
    <header className="glass-panel flex flex-wrap items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5 sm:px-4">
      {/* Gauche: Horloge + identite + statut global */}
      <div className="flex min-w-0 items-center gap-3 sm:gap-4">
        <div className="flex items-baseline gap-2">
          <span className="font-mono text-lg font-bold tracking-tight text-white tabular-nums sm:text-xl">
            {timeFormat.format(now)}
          </span>
          <span className="hidden text-xs capitalize text-stone-400 sm:inline">
            {dateFormat.format(now)}
          </span>
        </div>

        <span className="hidden h-5 w-px bg-white/10 md:inline-block" aria-hidden="true" />

        <div className="hidden min-w-0 md:flex md:items-center md:gap-2">
          <span className="font-mono text-xs text-stone-300">carretey-tristan.dev</span>
        </div>

        {isAdmin && !organizing && problems.length > 0 ? (
          <AdminHover
            className={`${statusPillClass} cursor-help focus-visible:outline-amber-300`}
            details={
              <ul className="space-y-1">
                {problems.map(service => (
                  <li key={service.id} className="flex items-center justify-between gap-3">
                    <span className="font-medium text-stone-100">{service.name}</span>
                    <span className={service.status === 'INDISPONIBLE' ? 'text-rose-300' : 'text-stone-400'}>
                      {serviceStatus(service)}
                    </span>
                  </li>
                ))}
              </ul>
            }
          >
            {statusContent}
          </AdminHover>
        ) : (
          <div className={statusPillClass}>{statusContent}</div>
        )}
      </div>

      {/* Centre: Declencheur Command Palette */}
      <button
        type="button"
        onClick={onOpenPalette}
        className="order-3 flex h-9 w-full items-center justify-between gap-3 rounded-xl border border-white/10 bg-black/30 px-3 text-xs text-stone-400 transition-all hover:border-white/25 hover:bg-black/45 hover:text-stone-200 focus-visible:outline-amber-300 lg:order-2 lg:w-72 xl:w-96"
      >
        <span className="flex min-w-0 items-center gap-2 truncate">
          <Search className="h-3.5 w-3.5 shrink-0 text-stone-400" aria-hidden="true" />
          <span className="truncate">Rechercher un service ou une action…</span>
        </span>
        <kbd className="hidden shrink-0 rounded-md border border-white/15 bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] text-stone-300 sm:inline-block">
          Ctrl K
        </kbd>
      </button>

      {/* Droite: Actions rapides + Admin */}
      <div className="order-2 flex items-center gap-1.5 sm:gap-2 lg:order-3">
        <button
          type="button"
          onClick={onRefresh}
          title={`Actualiser maintenant (${formatRelativeSeconds(lastUpdated, now)})`}
          className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-2.5 text-xs text-stone-300 transition-all hover:border-white/20 hover:bg-white/[0.09] hover:text-white focus-visible:outline-amber-300"
        >
          <RefreshCw className={`h-3.5 w-3.5 text-emerald-400 ${isRefreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span className="hidden font-mono text-[11px] tabular-nums xl:inline">
            {formatRelativeSeconds(lastUpdated, now)}
          </span>
        </button>

        <button
          type="button"
          onClick={onOpenTheme}
          title="Apparence, fonds et couleurs"
          aria-label="Apparence, fonds et couleurs"
          className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-2.5 text-xs text-stone-200 transition-all hover:border-white/20 hover:bg-white/[0.09] hover:text-white focus-visible:outline-amber-300"
        >
          <Palette className="h-3.5 w-3.5" style={{ color: 'var(--accent-strong)' }} aria-hidden="true" />
          <span className="hidden md:inline">Thème</span>
        </button>

        <button
          type="button"
          aria-pressed={organizing}
          onClick={onToggleOrganizing}
          title="Organiser et redimensionner la grille"
          className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-2.5 text-xs font-medium transition-all focus-visible:outline-amber-300 ${
            organizing
              ? 'accent-pill'
              : 'border-white/10 bg-white/[0.04] text-stone-200 hover:border-white/20 hover:bg-white/[0.09] hover:text-white'
          }`}
        >
          <GripVertical className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden md:inline">{organizing ? 'Terminer' : 'Organiser'}</span>
        </button>

        <AdminAccess onSession={onSession} openTrigger={adminOpenTrigger} />
      </div>
    </header>
  );
}
