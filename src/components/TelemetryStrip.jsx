import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Cloud, Cpu, Database, HardDrive, Lock, TrendingDown, TrendingUp } from 'lucide-react';
import Sparkline from './Sparkline.jsx';

const TELEMETRY_WINDOWS = [
  { id: '1H', label: '1H', points: 60 },
  { id: '6H', label: '6H', points: 360 },
  { id: '24H', label: '24H', points: 1440 },
];

function sliceWindow(history, windowId) {
  if (!Array.isArray(history) || !history.length) return [];
  const win = TELEMETRY_WINDOWS.find(w => w.id === windowId);
  if (!win || history.length <= win.points) return history;
  return history.slice(-win.points);
}

function thresholdColor(pct, fallback = '#e4e4e7') {
  if (typeof pct !== 'number' || Number.isNaN(pct)) return fallback;
  if (pct >= 88) return '#fb7185';
  if (pct >= 70) return '#fbbf24';
  return fallback;
}

function barColorClass(pct, defaultClass) {
  if (pct >= 90) return 'bg-rose-400';
  if (pct >= 80) return 'bg-amber-400';
  return defaultClass;
}

export default function TelemetryStrip({
  metrics,
  isAdmin,
  portfolioSeries,
  portfolioStats,
  portfolioTimeframe,
  setPortfolioTimeframe,
  onOpenAdminLogin,
}) {
  const [sysWindow, setSysWindow] = useState('6H');

  const cpuSeries = useMemo(() => sliceWindow(metrics.cpu?.history, sysWindow), [metrics.cpu?.history, sysWindow]);
  const ramSeries = useMemo(() => sliceWindow(metrics.ram?.history, sysWindow), [metrics.ram?.history, sysWindow]);

  const cpuPeak = useMemo(() => (cpuSeries.length ? Math.max(...cpuSeries) : null), [cpuSeries]);
  const cpuRaw = metrics.cpu?.raw ?? null;
  const cpuStroke = thresholdColor(cpuRaw, '#e4e4e7');

  const ramPct = metrics.ram?.percent ?? 0;
  const ramStroke = thresholdColor(ramPct, '#38bdf8');

  const { activePortfolioPoints, activePortfolioDates } = useMemo(() => {
    if (!portfolioSeries || portfolioSeries.length === 0) {
      return { activePortfolioPoints: [], activePortfolioDates: [] };
    }
    let filtered = portfolioSeries;
    if (portfolioTimeframe !== 'TOUT') {
      const lastItem = portfolioSeries[portfolioSeries.length - 1];
      const lastDate = new Date(lastItem?.d || Date.now());
      const months = portfolioTimeframe === '1M' ? 1 : portfolioTimeframe === '3M' ? 3 : 6;
      const minDate = new Date(lastDate);
      minDate.setMonth(minDate.getMonth() - months);
      const minTime = minDate.getTime();
      filtered = portfolioSeries.filter(p => !p.d || new Date(p.d).getTime() >= minTime);
      if (filtered.length === 0) filtered = portfolioSeries;
    }
    return {
      activePortfolioPoints: filtered.map(p => (typeof p === 'number' ? p : p.v)),
      activePortfolioDates: filtered.map(p => p.d || ''),
    };
  }, [portfolioSeries, portfolioTimeframe]);

  const activePortfolioDiff = useMemo(() => {
    if (!activePortfolioPoints || activePortfolioPoints.length < 2) return null;
    const start = activePortfolioPoints[0];
    const end = activePortfolioPoints[activePortfolioPoints.length - 1];
    const diff = end - start;
    const pct = (diff / (start || 1)) * 100;
    const sign = diff >= 0 ? '+' : '';
    return {
      positive: diff >= 0,
      diffFormatted: `${sign}${diff.toFixed(2).replace('.', ',')} €`,
      pctFormatted: `${sign}${pct.toFixed(2).replace('.', ',')} %`,
    };
  }, [activePortfolioPoints]);

  const isNegativePerf = portfolioTimeframe === 'TOUT'
    ? String(portfolioStats.perf || '').includes('-')
    : activePortfolioDiff ? !activePortfolioDiff.positive : false;

  const portfolioStroke = isNegativePerf ? '#fb7185' : '#34d399';
  const sysDisk = metrics.disk?.system || metrics.disk || {};
  const mediaDisk = metrics.disk?.media || {};
  const mediaMounted = mediaDisk.mounted !== false && mediaDisk.value && mediaDisk.value !== '—';

  const WindowSwitch = (
    <div className="flex items-center gap-0.5 rounded-lg border border-white/10 bg-black/35 p-0.5">
      {TELEMETRY_WINDOWS.map(w => (
        <button
          key={w.id}
          type="button"
          onClick={() => setSysWindow(w.id)}
          className={`rounded-md px-1.5 py-0.5 font-mono text-[9px] font-semibold transition-colors ${
            sysWindow === w.id
              ? 'bg-white/15 text-white'
              : 'text-stone-400 hover:text-stone-200'
          }`}
        >
          {w.label}
        </button>
      ))}
    </div>
  );

  return (
    <section aria-label="Télémétrie système" className="grid grid-cols-1 gap-3 sm:grid-cols-2 min-[1360px]:grid-cols-4 sm:gap-3.5">
      {/* 1. CPU */}
      <article className="glass-panel relative flex flex-col justify-between overflow-hidden rounded-2xl p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.06] text-stone-200">
              <Cpu className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-stone-400">Processeur</p>
              <p className="truncate font-mono text-[10px] text-stone-500" title={metrics.cpu?.delta}>
                {metrics.cpu?.delta || 'Chargement…'}{metrics.cpu?.cores ? ` · ${metrics.cpu.cores} cœurs` : ''}
              </p>
            </div>
          </div>
          {WindowSwitch}
        </div>

        <div className="mt-3 flex items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="font-mono text-2xl font-bold tracking-tight text-white tabular-nums">
              {metrics.cpu?.value || '—'}
            </p>
            <p className="mt-1 font-mono text-[10px] text-stone-400 tabular-nums">
              {cpuPeak != null ? `Pic ${sysWindow} : ${cpuPeak.toFixed(1).replace('.', ',')} %` : 'Collecte en cours'}
            </p>
          </div>
          <div className="h-10 w-32 shrink-0 sm:w-36">
            <Sparkline
              data={cpuSeries}
              color={cpuStroke}
              minZero
              minSpan={20}
              height={40}
              width={150}
              className="h-full w-full"
              formatTooltip={(val, idx, total) => {
                const minAgo = total - 1 - idx;
                const timeStr = minAgo === 0 ? 'Actuel' : minAgo < 60 ? `il y a ${minAgo} min` : `il y a ${Math.floor(minAgo / 60)}h ${minAgo % 60}m`;
                return {
                  label: `${typeof val === 'number' ? val.toFixed(1).replace('.', ',') : val} %`,
                  sublabel: timeStr,
                };
              }}
            />
          </div>
        </div>
      </article>

      {/* 2. RAM */}
      <article className="glass-panel relative flex flex-col justify-between overflow-hidden rounded-2xl p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl border border-sky-400/20 bg-sky-500/10 text-sky-300">
              <HardDrive className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-stone-400">Mémoire Vive</p>
              <p className="truncate font-mono text-[10px] text-stone-500 tabular-nums">
                {metrics.ram?.delta || 'Chargement…'}
              </p>
            </div>
          </div>
          <span className={`rounded-md border px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums ${
            ramPct >= 88
              ? 'border-rose-400/30 bg-rose-500/15 text-rose-300'
              : ramPct >= 75
                ? 'border-amber-400/30 bg-amber-500/15 text-amber-200'
                : 'border-sky-400/25 bg-sky-500/10 text-sky-300'
          }`}>
            {ramPct ? `${ramPct}%` : '—'}
          </span>
        </div>

        <div className="mt-3 flex items-end justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="font-mono text-2xl font-bold tracking-tight text-white tabular-nums">
              {metrics.ram?.value || '—'}
            </p>
            <div className="mt-2 h-1.5 w-full max-w-[8rem] overflow-hidden rounded-full bg-white/[0.08]">
              <div
                className={`h-full rounded-full transition-all duration-500 ${barColorClass(ramPct, 'bg-sky-400')}`}
                style={{ width: `${Math.min(100, ramPct)}%` }}
              />
            </div>
          </div>
          <div className="h-10 w-32 shrink-0 sm:w-36">
            <Sparkline
              data={ramSeries}
              color={ramStroke}
              minSpan={1.6}
              height={40}
              width={150}
              className="h-full w-full"
              formatTooltip={(val, idx, total) => {
                const minAgo = total - 1 - idx;
                const timeStr = minAgo === 0 ? 'Actuel' : minAgo < 60 ? `il y a ${minAgo} min` : `il y a ${Math.floor(minAgo / 60)}h ${minAgo % 60}m`;
                const num = typeof val === 'number' ? val : parseFloat(val);
                const pct = metrics.ram?.total ? Math.round((num / metrics.ram.total) * 100) : null;
                return {
                  label: `${num.toFixed(2).replace('.', ',')} Go${pct ? ` (${pct}%)` : ''}`,
                  sublabel: timeStr,
                };
              }}
            />
          </div>
        </div>
      </article>

      {/* 3. STOCKAGES (NVMe + Google Drive) */}
      <article className="glass-panel relative flex flex-col justify-between overflow-hidden rounded-2xl p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.06] text-stone-200">
              <Database className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-stone-400">Stockages</p>
              <p className="truncate font-mono text-[10px] text-stone-500">NVMe local & Rclone</p>
            </div>
          </div>
          <span className="rounded-md border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[9px] text-stone-400">
            2 VOLUMES
          </span>
        </div>

        <div className="mt-3 flex flex-col gap-2.5">
          {/* Volume 1: NVMe / */}
          <div>
            <div className="mb-1 flex items-baseline justify-between gap-2 text-[11px]">
              <span className="flex min-w-0 items-center gap-1.5 truncate font-medium text-stone-200">
                <HardDrive className="h-3 w-3 shrink-0 text-stone-400" aria-hidden="true" />
                <span className="truncate">Système</span>
                {sysDisk.free && <span className="hidden font-mono text-[10px] text-stone-500 sm:inline">· {sysDisk.free} libres</span>}
              </span>
              <span className="shrink-0 font-mono text-xs font-semibold text-white tabular-nums">
                {sysDisk.value || '—'}
                <span className="ml-1 text-[10px] font-normal text-stone-400">
                  {sysDisk.percent != null ? `(${sysDisk.percent}%)` : ''}
                </span>
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
              <div
                className={`h-full rounded-full transition-all duration-500 ${barColorClass(sysDisk.percent ?? 0, 'bg-stone-200')}`}
                style={{ width: `${Math.min(100, sysDisk.percent ?? 0)}%` }}
              />
            </div>
          </div>

          {/* Volume 2: Google Drive /mnt/media */}
          <div>
            <div className="mb-1 flex items-baseline justify-between gap-2 text-[11px]">
              <span className="flex min-w-0 items-center gap-1.5 truncate font-medium text-stone-200">
                <Cloud className={`h-3 w-3 shrink-0 ${mediaMounted ? 'text-cyan-400' : 'text-stone-500'}`} aria-hidden="true" />
                <span className="truncate">Médias</span>
                {mediaMounted && mediaDisk.free && (
                  <span className="hidden font-mono text-[10px] text-stone-500 sm:inline">· {mediaDisk.free} libres</span>
                )}
              </span>
              <span className={`shrink-0 font-mono text-xs font-semibold tabular-nums ${mediaMounted ? 'text-cyan-300' : 'text-stone-500'}`}>
                {mediaMounted ? mediaDisk.value : 'Non monté'}
                {mediaMounted && mediaDisk.percent != null && (
                  <span className="ml-1 text-[10px] font-normal text-stone-400">({mediaDisk.percent}%)</span>
                )}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
              <div
                className={`h-full rounded-full transition-all duration-500 ${mediaMounted ? barColorClass(mediaDisk.percent ?? 0, 'bg-cyan-400') : 'bg-stone-700'}`}
                style={{ width: `${mediaMounted ? Math.min(100, mediaDisk.percent ?? 0) : 0}%` }}
              />
            </div>
          </div>
        </div>
      </article>

      {/* 4. PATRIMOINE */}
      {isAdmin ? (
        <a
          href="https://portfolio.carretey-tristan.dev"
          target="_blank"
          rel="noopener noreferrer"
          className="glass-panel glass-card-interactive group relative flex flex-col justify-between overflow-hidden rounded-2xl p-4"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl border ${
                isNegativePerf
                  ? 'border-rose-400/25 bg-rose-500/15 text-rose-300'
                  : 'border-emerald-400/25 bg-emerald-500/15 text-emerald-300'
              }`}>
                {isNegativePerf ? <TrendingDown className="h-4 w-4" aria-hidden="true" /> : <TrendingUp className="h-4 w-4" aria-hidden="true" />}
              </span>
              <div className="min-w-0">
                <p className="flex items-center gap-1 text-[11px] font-medium text-stone-300">
                  <span className="truncate">Patrimoine</span>
                  <ArrowUpRight className="h-3 w-3 shrink-0 text-stone-500 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" aria-hidden="true" />
                </p>
                <p className="truncate font-mono text-[10px] text-stone-500">Portfolio Monétaire</p>
              </div>
            </div>

            <div
              className="z-10 flex shrink-0 items-center gap-0.5 rounded-lg border border-white/10 bg-black/40 p-0.5"
              onClick={e => { e.preventDefault(); e.stopPropagation(); }}
            >
              {['1M', '3M', '6M', 'TOUT'].map(tf => (
                <button
                  key={tf}
                  type="button"
                  onClick={e => { e.preventDefault(); e.stopPropagation(); setPortfolioTimeframe(tf); }}
                  className={`rounded-md px-1.5 py-0.5 font-mono text-[9px] font-semibold transition-colors ${
                    portfolioTimeframe === tf
                      ? (isNegativePerf ? 'bg-rose-400 text-stone-950' : 'bg-emerald-400 text-stone-950')
                      : 'text-stone-400 hover:text-white'
                  }`}
                >
                  {tf}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-3 flex items-end justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate font-mono text-xl font-bold tracking-tight text-white tabular-nums sm:text-2xl">
                {portfolioStats.valeur}
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                <span className={`inline-flex items-center rounded-md border px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums ${
                  isNegativePerf
                    ? 'border-rose-400/25 bg-rose-500/12 text-rose-300'
                    : 'border-emerald-400/25 bg-emerald-500/12 text-emerald-300'
                }`}>
                  {portfolioTimeframe === 'TOUT'
                    ? portfolioStats.perf
                    : `${activePortfolioDiff?.pctFormatted || '0,00 %'} (${activePortfolioDiff?.diffFormatted || '0,00 €'})`}
                </span>
              </div>
            </div>
            <div className="h-10 w-28 shrink-0 sm:w-32">
              <Sparkline
                data={activePortfolioPoints}
                color={portfolioStroke}
                height={40}
                width={130}
                className="h-full w-full"
                formatTooltip={(val, idx) => {
                  const rawDate = activePortfolioDates[idx];
                  let dateStr = '';
                  if (rawDate) {
                    const d = new Date(rawDate);
                    dateStr = Number.isNaN(d.getTime()) ? rawDate : d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
                  }
                  const num = typeof val === 'number' ? val : parseFloat(val);
                  return {
                    label: `${num.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`,
                    sublabel: dateStr || undefined,
                  };
                }}
              />
            </div>
          </div>
        </a>
      ) : (
        <div className="glass-panel relative flex flex-col justify-between overflow-hidden rounded-2xl p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl border border-emerald-400/25 bg-emerald-500/12 text-emerald-300">
                <Lock className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-[11px] font-medium text-stone-300">Patrimoine</p>
                <p className="font-mono text-[10px] text-stone-500">Accès privé</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenAdminLogin}
              className="rounded-lg border border-white/12 bg-white/[0.06] px-2.5 py-1 text-[11px] font-medium text-stone-200 transition-colors hover:border-amber-300/40 hover:bg-amber-300/10 hover:text-amber-100"
            >
              Déverrouiller
            </button>
          </div>
          <div aria-hidden="true" className="pointer-events-none mt-3 flex select-none items-end justify-between gap-2 blur-[5px] opacity-65">
            <div>
              <div className="font-mono text-2xl font-bold text-white">•• •••,•• €</div>
              <div className="mt-1 inline-block rounded-md border border-emerald-400/20 bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[10px] text-emerald-300">
                +••,•• %
              </div>
            </div>
            <div className="h-10 w-28">
              <Sparkline data={[2, 2.7, 2.5, 3.6, 3.4, 4.5, 4.3, 5.4]} color="#34d399" height={40} width={120} />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
