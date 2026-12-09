import React from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Film,
  Layers,
  Lock,
  Star,
} from 'lucide-react';
import AdminHover from '../AdminHover.jsx';
import JellyfinStreams from '../JellyfinStreams.jsx';
import {
  checkDate,
  detailDate,
  detailSections,
  formatEta,
  formatSeedEta,
  incidentDuration,
  isVerifiedOnline,
  ratioFormat,
  ServiceIcon,
  serviceHref,
  serviceStatus,
} from '../data/presets.jsx';

const METRIC_LABELS = {
  'FLUX ACTIFS': 'Flux',
  FILMS: 'Films',
  'SÉRIES': 'Séries',
  PENDING: 'À valider',
  APPROVED: 'Validées',
  AVAILABLE: 'Dispos',
  LEECH: 'Leech',
  DOWNLOAD: 'DL',
  SEED: 'Terminés',
  UPLOAD: 'UL',
  WANTED: 'Wanted',
  MISSING: 'Manquants',
  QUEUED: 'File',
  MOVIES: 'Films',
  SERIES: 'Séries',
  QUEUE: 'File',
  PROCESSED: 'Traités',
  ERRORED: 'Erreurs',
  SAVED: 'Gagné',
  RESTANT: 'Libre',
  'UTILISÉ': 'Utilisé',
  TOTAL: 'Total',
};

export function DetailSection({ section }) {
  const metric = section.metrics?.[0];
  const showSeedingStats = metric === 'SEED';
  const Icon = metric === 'PENDING' ? Clock : metric === 'APPROVED' ? CheckCircle2 : metric === 'AVAILABLE' ? Film : Layers;
  const accent = metric === 'APPROVED'
    ? 'bg-emerald-300/10 text-emerald-300'
    : metric === 'AVAILABLE'
      ? 'bg-sky-300/10 text-sky-300'
      : 'bg-amber-300/10 text-amber-200';

  return (
    <div>
      <div className="mb-2 flex items-center gap-2.5">
        <span className={`grid size-7 shrink-0 place-items-center rounded-lg ${accent}`}>
          <Icon className="size-3.5" aria-hidden="true" />
        </span>
        <p className="font-semibold tracking-tight text-stone-50">{section.title}</p>
      </div>
      {section.items.length ? (
        <ul className="divide-y divide-white/[0.07] rounded-xl border border-white/[0.08] bg-black/25">
          {section.items.map((item, index) => {
            const meta = [
              item.detail,
              item.progress != null && `${item.progress} %`,
              !showSeedingStats && formatEta(item.secondsLeft),
              detailDate(item.date),
            ].filter(Boolean);
            return (
              <li key={index} className="px-2.5 py-2">
                <p className="break-words font-medium text-stone-100">{item.title}</p>
                {!!meta.length && <p className="mt-0.5 text-[11px] text-stone-400">{meta.join(' · ')}</p>}
                {showSeedingStats && (
                  <dl className="mt-1.5 flex flex-wrap gap-1.5 text-[11px]">
                    <div className="flex items-baseline gap-1.5 rounded-md bg-white/5 px-1.5 py-0.5">
                      <dt className="text-stone-400">ETA</dt>
                      <dd className="font-medium tabular-nums text-stone-100">{formatSeedEta(item.secondsLeft)}</dd>
                    </div>
                    <div className="flex items-baseline gap-1.5 rounded-md bg-white/5 px-1.5 py-0.5">
                      <dt className="text-stone-400">Ratio</dt>
                      <dd className="font-medium tabular-nums text-stone-100">
                        {item.ratio == null ? '-' : ratioFormat.format(item.ratio)}
                      </dd>
                    </div>
                  </dl>
                )}
                {item.progress != null && (
                  <progress max={100} value={item.progress} className="mt-1.5 block h-1 w-full accent-amber-300" aria-label="Progression" />
                )}
                {item.note && <p className="mt-1 text-amber-200">{item.note}</p>}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="rounded-xl border border-white/[0.08] bg-black/25 px-2.5 py-2 text-stone-300">{section.empty}</p>
      )}
      {section.remaining > 0 && <p className="mt-1 text-stone-400">+ {section.remaining} de plus dans qBittorrent</p>}
    </div>
  );
}

export function ServiceDetails({ service, incident }) {
  return (
    <div className="space-y-3">
      {detailSections(service).map(section => <DetailSection key={section.title} section={section} />)}
      {service.checkedAt && (
        <p className="font-mono text-[10px] text-stone-400">
          Dernier contrôle : {checkDate.format(new Date(service.checkedAt))}
        </p>
      )}
      {service.hasApiError && service.lastSuccess && (
        <p className="text-stone-300">Dernier succès : {detailDate(service.lastSuccess)}</p>
      )}
      {incident && (
        <p className="text-amber-200">
          {incident.endedAt ? 'Dernière panne' : 'Panne en cours'} le {detailDate(incident.startedAt)} · {incidentDuration(incident)}
        </p>
      )}
    </div>
  );
}

export function hasServiceDetails(service, incident) {
  return Boolean(detailSections(service).length || incident || service.checkedAt || (service.hasApiError && service.lastSuccess));
}

function parseNumeric(val) {
  if (typeof val === 'number') return val;
  const cleaned = String(val || '').replace(/\s/g, '').replace(',', '.');
  const num = Number.parseFloat(cleaned);
  return Number.isFinite(num) ? num : null;
}

function isNonZeroSpeed(val) {
  const str = String(val || '').trim();
  return Boolean(str && str !== '—' && !/^0([.,]0+)?\s*B\/s$/i.test(str));
}

function ServiceMetric({ stat, serviceId, section, openRequests }) {
  const Metric = section ? AdminHover : openRequests ? 'button' : 'div';
  const label = METRIC_LABELS[stat.label] || stat.label;
  const numericVal = parseNumeric(stat.value);

  const highlightPending = serviceId === 'jellyseerr' && stat.label === 'PENDING' && numericVal > 0;
  const highlightDownload = serviceId === 'qbittorrent' && stat.label === 'DOWNLOAD' && isNonZeroSpeed(stat.value);
  const highlightUpload = serviceId === 'qbittorrent' && stat.label === 'UPLOAD' && isNonZeroSpeed(stat.value);
  const highlightErrors = serviceId === 'tdarr' && stat.label === 'ERRORED' && numericVal > 0;
  const highlightQueue = (serviceId === 'radarr' || serviceId === 'sonarr') && stat.label === 'QUEUED' && numericVal > 0;

  const valueTone = highlightPending || highlightQueue
    ? 'text-amber-300'
    : highlightDownload
      ? 'text-sky-300'
      : highlightUpload
        ? 'text-emerald-300'
        : highlightErrors
          ? 'text-rose-300'
          : 'text-white';

  const requestButton = openRequests && {
    'aria-haspopup': 'dialog',
    'aria-label': `Gérer les demandes Jellyseerr (${stat.value} à valider)`,
    ...(section ? { onActivate: openRequests } : { type: 'button', onClick: openRequests }),
  };

  return (
    <Metric
      {...(section
        ? {
            'aria-label': `${label} ${stat.value} · ${section.title}`,
            details: (
              <>
                <DetailSection section={section} />
                {openRequests && (
                  <p className="mt-2 text-[11px] text-amber-200">Clique sur le compteur pour gérer les demandes.</p>
                )}
              </>
            ),
          }
        : {})}
      {...requestButton}
      className={`min-w-0 rounded-xl border px-2.5 py-2 text-left transition-colors ${
        highlightPending
          ? 'relative z-20 cursor-pointer border-amber-400/45 bg-amber-400/12 hover:bg-amber-400/20 focus-visible:outline-amber-300'
          : openRequests
            ? 'relative z-20 cursor-pointer border-amber-300/30 bg-black/25 hover:bg-amber-300/10 focus-visible:outline-amber-300'
            : section
              ? 'relative z-20 cursor-help border-white/[0.07] bg-black/25 hover:border-amber-300/40 hover:bg-amber-300/[0.06] focus-visible:outline-amber-300'
              : 'border-white/[0.06] bg-black/25'
      }`}
    >
      <span className={`block truncate font-mono text-xs font-bold tracking-tight tabular-nums ${valueTone}`}>
        {stat.value}
      </span>
      <span className="mt-0.5 block truncate text-[9px] font-semibold uppercase tracking-wider text-stone-400">
        {label}
      </span>
    </Metric>
  );
}

const ServiceCard = React.memo(function ServiceCard({
  service,
  isAdmin,
  organizing,
  moveHandle,
  incident,
  openRequests,
  isFavorite,
  onToggleFavorite,
  mediaDiskPercent,
  cardSize = '1',
}) {
  const isMini = cardSize === 'xs';
  const isCompact = cardSize === 'sm';
  const href = organizing ? undefined : serviceHref(service, isAdmin);
  const isClickable = Boolean(href);
  const online = isVerifiedOnline(service);
  const unavailable = service.status === 'INDISPONIBLE';
  const detailsEnabled = isAdmin && !organizing;
  const hasBadgeDetails = detailsEnabled && hasServiceDetails(service, incident);
  const sections = detailsEnabled ? detailSections(service) : [];
  const Badge = hasBadgeDetails ? AdminHover : 'span';

  const activeStreams = service.id === 'jellyfin'
    ? parseNumeric(service.stats?.find(s => s.label === 'FLUX ACTIFS')?.value)
    : 0;
  const pendingRequests = service.id === 'jellyseerr'
    ? parseNumeric(service.stats?.find(s => s.label === 'PENDING')?.value)
    : 0;

  let inlineProgress = null;
  if (service.id === 'tdarr' && !service.hasApiError) {
    const q = parseNumeric(service.stats?.find(s => s.label === 'QUEUE')?.value);
    const p = parseNumeric(service.stats?.find(s => s.label === 'PROCESSED')?.value);
    if (q != null && p != null && q + p > 0) {
      inlineProgress = { pct: Math.round((p / (q + p)) * 100), color: 'bg-orange-400', label: `${Math.round((p / (q + p)) * 100)}% traités` };
    }
  } else if (service.id === 'gdrive' && !service.hasApiError && typeof mediaDiskPercent === 'number' && mediaDiskPercent > 0) {
    inlineProgress = { pct: mediaDiskPercent, color: mediaDiskPercent >= 85 ? 'bg-amber-400' : 'bg-cyan-400', label: `${mediaDiskPercent}% utilisés` };
  }

  const statCount = service.stats?.length || 0;
  const metricGridClass = statCount === 4
    ? 'grid-cols-2'
    : statCount === 3
      ? 'grid-cols-3'
      : 'grid-cols-2';

  const checkTitle = service.checkedAt
    ? `Dernier contrôle : ${checkDate.format(new Date(service.checkedAt))}`
    : 'Aucun contrôle disponible';

  // Rendu XS (Mini tuile ultra-compacte)
  if (isMini) {
    return (
      <div
        title={`${service.name} · ${service.subtitle} (${checkTitle})`}
        className={`glass-card group relative flex flex-1 items-center justify-between gap-2 overflow-hidden rounded-xl px-2.5 py-2 ${
          isClickable ? 'glass-card-interactive' : ''
        } ${unavailable ? 'border-rose-500/30' : ''}`}
      >
        {isClickable && (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Ouvrir ${service.name}`}
            className="absolute inset-0 z-10 rounded-xl focus-visible:outline-amber-300"
          />
        )}
        <div className="relative flex min-w-0 flex-1 items-center gap-2">
          <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg border ${service.accentBg || 'border-white/10 bg-white/[0.06] text-stone-200'}`}>
            <ServiceIcon type={service.iconType} iconImg={service.iconImg} className="h-3.5 w-3.5" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1">
              <h4 className="truncate text-xs font-semibold text-stone-100 group-hover:text-white">
                {service.name}
              </h4>
              {activeStreams > 0 && <span className="h-1.5 w-1.5 shrink-0 animate-pulse rounded-full bg-emerald-400" title={`${activeStreams} flux actif(s)`} />}
              {pendingRequests > 0 && <span className="rounded bg-amber-400/20 px-1 font-mono text-[9px] font-bold text-amber-300">{pendingRequests}</span>}
            </div>
            <p className="truncate font-mono text-[9px] text-stone-500 tabular-nums">
              {unavailable ? 'Hors ligne' : service.ping != null ? `${service.ping} ms` : online ? 'En ligne' : 'Attente'}
            </p>
          </div>
        </div>

        <div className="relative flex shrink-0 items-center gap-1">
          <Badge
            {...(hasBadgeDetails
              ? {
                  'aria-label': `Détails de ${service.name} : ${serviceStatus(service)}`,
                  details: <ServiceDetails service={service} incident={incident} />,
                }
              : {})}
            className={`grid h-5 w-5 place-items-center rounded-full ${hasBadgeDetails ? 'relative z-20 cursor-help hover:bg-white/10' : ''}`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                unavailable
                  ? 'bg-rose-400 shadow-[0_0_6px_rgba(251,113,133,0.85)]'
                  : online
                    ? 'bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)]'
                    : 'bg-stone-500'
              }`}
            />
          </Badge>
        </div>
      </div>
    );
  }

  return (
    <div
      title={checkTitle}
      className={`glass-card group relative flex flex-1 flex-col justify-between overflow-hidden rounded-2xl ${
        isCompact ? 'p-2.5 sm:p-3' : 'p-3.5 sm:p-4'
      } ${isClickable ? 'glass-card-interactive' : ''} ${unavailable ? 'border-rose-500/25' : ''} ${
        service.id === 'jellyfin' && isAdmin ? 'hover:z-30 focus-within:z-30' : ''
      }`}
    >
      {isClickable && (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Ouvrir ${service.name}`}
          className="absolute inset-0 z-10 rounded-2xl focus-visible:outline-amber-300"
        />
      )}

      {/* Lueur d'ambiance discrete aux couleurs du service au survol */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-12 -left-10 h-28 w-28 rounded-full opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: `radial-gradient(circle, ${service.accentGlow || 'rgba(255,255,255,0.08)'} 0%, transparent 70%)` }}
      />

      {/* Ligne superieure : Icone + Titre + Statut + Etoile */}
      <div className="relative flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <div
            className={`flex shrink-0 items-center justify-center rounded-xl border shadow-sm transition-transform duration-200 group-hover:scale-[1.04] ${
              isCompact ? 'h-8 w-8' : 'h-9 w-9'
            } ${
              moveHandle ? 'border-amber-300/30 bg-amber-300/10 text-amber-200' : (service.accentBg || 'border-white/10 bg-white/[0.06] text-stone-200')
            }`}
          >
            {moveHandle || <ServiceIcon type={service.iconType} iconImg={service.iconImg} className={isCompact ? 'h-3.5 w-3.5' : 'h-4 w-4'} />}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <h4 className={`truncate font-semibold text-stone-100 transition-colors group-hover:text-white ${isCompact ? 'text-xs' : 'text-sm'}`}>
                {service.name}
              </h4>
              {service.adminOnly && (
                <Lock className="h-3 w-3 shrink-0 text-amber-300/70" title="Protégé par SSO admin" aria-hidden="true" />
              )}
              {activeStreams > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-1.5 py-0.2 text-[9px] font-semibold text-emerald-300">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                  LIVE
                </span>
              )}
              {isClickable && !isCompact && (
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-stone-500 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-stone-200 group-hover:opacity-100" aria-hidden="true" />
              )}
            </div>
            {!isCompact && <p className="mt-0.5 truncate text-[11px] text-stone-400">{service.subtitle}</p>}
          </div>
        </div>

        {/* Statut + Latence + Bouton Favori */}
        <div className="flex shrink-0 flex-col items-end gap-0.5">
          <div className="flex items-center gap-1">
            <Badge
              {...(hasBadgeDetails
                ? {
                    'aria-label': `Détails de ${service.name} : ${serviceStatus(service)}`,
                    details: <ServiceDetails service={service} incident={incident} />,
                  }
                : {})}
              className={`flex items-center gap-1 rounded-full border text-[10px] font-semibold tracking-wide ${
                isCompact ? 'px-1.5 py-0.5' : 'px-2 py-0.5'
              } ${
                unavailable
                  ? 'border-rose-500/30 bg-rose-500/15 text-rose-300'
                  : online
                    ? 'border-emerald-500/25 bg-emerald-500/10 text-emerald-300'
                    : 'border-white/10 bg-white/[0.05] text-stone-400'
              } ${hasBadgeDetails ? 'relative z-20 cursor-help hover:border-amber-300/45 focus-visible:outline-amber-300' : ''}`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  unavailable ? 'bg-rose-400' : online ? 'bg-emerald-400' : 'bg-stone-500'
                }`}
              />
              {!isCompact && <span>{online ? 'En ligne' : unavailable ? 'Hors ligne' : 'Attente'}</span>}
              {isCompact && <span className="font-mono text-[9px] tabular-nums">{service.ping != null ? `${service.ping}ms` : online ? 'OK' : unavailable ? 'ERR' : '-'}</span>}
            </Badge>

            {!organizing && onToggleFavorite && (
              <button
                type="button"
                onClick={e => {
                  e.preventDefault();
                  e.stopPropagation();
                  onToggleFavorite(service.id);
                }}
                aria-label={isFavorite ? `Retirer ${service.name} des favoris` : `Ajouter ${service.name} aux favoris`}
                title={isFavorite ? 'Retirer des favoris' : 'Épingler dans les favoris'}
                className={`relative z-20 grid h-6 w-6 place-items-center rounded-lg transition-all focus-visible:outline-amber-300 ${
                  isFavorite
                    ? 'text-amber-300 opacity-100 hover:bg-amber-300/15'
                    : 'text-stone-500 opacity-0 hover:bg-white/10 hover:text-stone-200 group-hover:opacity-100 focus-visible:opacity-100'
                }`}
              >
                <Star className={`h-3.5 w-3.5 ${isFavorite ? 'fill-amber-300' : ''}`} aria-hidden="true" />
              </button>
            )}
          </div>

          {!isCompact && (
            <span className="font-mono text-[10px] text-stone-500 tabular-nums">
              {service.ping == null ? (service.port ? `:${service.port}` : '-') : `${service.ping} ms`}
            </span>
          )}
        </div>
      </div>

      {/* Barre de progression inline (Tdarr / Google Drive) */}
      {inlineProgress && (
        <div className={`relative ${isCompact ? 'mt-2' : 'mt-2.5'}`}>
          <div className="h-1 w-full overflow-hidden rounded-full bg-white/[0.07]">
            <div
              className={`h-full rounded-full transition-all duration-500 ${inlineProgress.color}`}
              style={{ width: `${Math.min(100, inlineProgress.pct)}%` }}
            />
          </div>
        </div>
      )}

      {/* Metriques temps reel ou alerte erreur */}
      {(service.hasApiError || statCount > 0) && (
        <div className={`relative ${isCompact ? 'mt-2' : 'mt-3'}`}>
          {service.hasApiError ? (
            <div className="flex w-full items-center gap-2 rounded-xl border border-rose-500/35 bg-rose-950/55 px-2.5 py-1.5 text-[11px] font-medium text-rose-200">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-rose-400" aria-hidden="true" />
              <span className="truncate">{service.error || 'API indisponible'}</span>
            </div>
          ) : (
            <div className={`grid gap-1.5 ${metricGridClass}`}>
              {service.stats.map(st =>
                service.id === 'jellyfin' && detailsEnabled && st.label === 'FLUX ACTIFS' && Array.isArray(service.playback) ? (
                  <JellyfinStreams key={st.label} stat={{ ...st, label: 'Flux' }} streams={service.playback} />
                ) : (
                  <ServiceMetric
                    key={st.label}
                    stat={st}
                    serviceId={service.id}
                    section={sections.find(section => section.metrics?.includes(st.label))}
                    openRequests={detailsEnabled && st.label === 'PENDING' ? openRequests : undefined}
                  />
                ),
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
});

export default ServiceCard;
