import AdminHover from './AdminHover.jsx';
import { ChevronDown, Play } from 'lucide-react';

const playbackModes = {
  DirectPlay: 'Lecture directe',
  DirectStream: 'Flux direct',
  Transcode: 'Transcodage',
};

function formatTime(seconds) {
  const hours = Math.floor(seconds / 3600);
  const minutes = String(Math.floor(seconds / 60) % 60).padStart(2, '0');
  const remainder = String(seconds % 60).padStart(2, '0');
  return hours ? `${hours}:${minutes}:${remainder}` : `${minutes}:${remainder}`;
}

function Stream({ stream }) {
  const episode = stream.series && stream.episode != null
    ? `S${String(stream.season ?? '?').padStart(2, '0')}E${String(stream.episode).padStart(2, '0')}` : null;
  const progress = stream.position != null && stream.duration
    ? Math.min(100, Math.round(stream.position * 100 / stream.duration)) : null;
  const resolution = stream.width && stream.height ? `${stream.width} × ${stream.height}` : null;
  const quality = [resolution, stream.codec?.toUpperCase()].filter(Boolean).join(' · ');
  return (
    <li className="space-y-2 rounded-xl border border-white/10 bg-white/5 p-2.5">
      <div className="flex flex-wrap items-start justify-between gap-x-2 gap-y-1">
        <p className="min-w-0 flex-1 break-words font-semibold text-stone-100">{stream.title}</p>
        <span className={stream.paused ? 'text-amber-300' : 'text-emerald-300'}>{stream.paused ? 'En pause' : 'En lecture'}</span>
      </div>
      {stream.series && <p className="text-stone-300">{[stream.series, episode].filter(Boolean).join(' · ')}</p>}
      <p className="break-words text-stone-400">{[stream.user || 'Compte inconnu', stream.device || 'Appareil inconnu', stream.client].filter(Boolean).join(' · ')}</p>
      <p className="text-stone-300">{playbackModes[stream.method] || 'Mode non communiqué'} · {quality || 'Qualité non communiquée'}</p>
      {stream.position != null && (
        <div>
          <p className="font-mono text-stone-300">{formatTime(stream.position)}{stream.duration ? ` / ${formatTime(stream.duration)}` : ''}{progress != null ? ` · ${progress} %` : ''}</p>
          {progress != null && <progress className="mt-1 h-1.5 w-full accent-emerald-400" value={progress} max="100" aria-label="Progression de la lecture" />}
        </div>
      )}
    </li>
  );
}

export default function JellyfinStreams({ stat, streams }) {
  const details = (
    <>
      <div className="mb-2 flex items-center gap-2.5">
        <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-amber-300/10 text-amber-200"><Play className="size-3.5" aria-hidden="true" /></span>
        <p className="font-semibold tracking-tight text-stone-50">Lectures Jellyfin</p>
      </div>
      {streams.length ? (
        <ul className="space-y-2">
          {streams.map((stream, index) => <Stream key={index} stream={stream} />)}
        </ul>
      ) : <p className="rounded-xl border border-white/[0.08] bg-black/20 px-2.5 py-2">Aucune lecture en cours.</p>}
    </>
  );
  return (
    <AdminHover details={details} disclosure
      className="relative z-20 min-w-0 rounded-xl border border-white/[0.07] bg-black/25 px-2 py-1.5 text-center transition-colors hover:border-amber-300/40 hover:bg-amber-300/[0.06] focus-visible:outline-amber-300">
      <span className="block truncate text-xs font-bold tracking-tight text-white">{stat.value}</span>
      <span className="mt-0.5 flex items-center justify-center gap-0.5 text-[9px] font-medium uppercase tracking-wider text-stone-300/70">
        <span className="truncate">{stat.label}</span><ChevronDown className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
      </span>
    </AdminHover>
  );
}
