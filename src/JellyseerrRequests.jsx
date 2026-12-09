import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';

const endpoint = '/api/admin/jellyseerr/requests';
const pageSize = 8;
const dateFormat = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'short', timeStyle: 'short' });

async function api(url, options) {
  const response = await fetch(url, { cache: 'no-store', ...options });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Jellyseerr est indisponible.');
  return data;
}

export default function JellyseerrRequests({ onClose, onRefresh }) {
  const dialog = useRef(null);
  const [skip, setSkip] = useState(0);
  const [revision, setRevision] = useState(0);
  const [page, setPage] = useState(null);
  const [busy, setBusy] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    api(`${endpoint}?skip=${skip}`, { signal: controller.signal }).then(data => {
      if (!data.items.length && skip > 0) setSkip(current => Math.max(0, current - pageSize));
      else setPage(data);
    }).catch(error => {
      if (!controller.signal.aborted) setLoadError(error.message);
    });
    return () => controller.abort();
  }, [skip, revision]);

  function reload() {
    setPage(null);
    setLoadError('');
    setRevision(value => value + 1);
  }

  async function decide(item, decision) {
    setBusy(item.id);
    setFeedback(null);
    try {
      await api(`${endpoint}/${item.id}/${decision}`, {
        method: 'POST',
        headers: { 'X-Dashboard-Action': 'jellyseerr' },
      });
      setFeedback({ message: decision === 'approve' ? `Demande approuvée pour « ${item.title} ».` : `Demande refusée pour « ${item.title} ».` });
    } catch (error) {
      setFeedback({ error: true, message: error.message });
    } finally {
      reload();
      setBusy(null);
      onRefresh();
    }
  }

  function go(offset) {
    setPage(null);
    setLoadError('');
    setSkip(current => current + offset);
  }

  return (
    <dialog ref={dialog} aria-labelledby="jellyseerr-requests-title"
      onCancel={event => { event.preventDefault(); if (!busy) onClose(); }}
      className="m-auto max-h-[min(85dvh,42rem)] w-[calc(100%-2rem)] max-w-xl overflow-auto rounded-2xl border border-white/15 bg-stone-950 p-4 text-stone-100 shadow-2xl backdrop:bg-black/70 sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 id="jellyseerr-requests-title" className="text-base font-semibold">Demandes Jellyseerr à valider</h2>
        <button type="button" aria-label="Fermer" onClick={onClose} disabled={Boolean(busy)}
          className="rounded-lg p-2 text-stone-300 hover:bg-white/10 focus-visible:outline-amber-300 disabled:opacity-40"><X className="h-5 w-5" /></button>
      </div>
      {feedback && <p role="status" className={`mb-3 text-sm ${feedback.error ? 'text-rose-300' : 'text-emerald-300'}`}>{feedback.message}</p>}
      {loadError && <p role="alert" className="text-sm text-rose-300">{loadError}</p>}
      {!page && !loadError && <p role="status" className="text-sm text-stone-400">Chargement des demandes…</p>}
      {page && !page.items.length && <p className="text-sm text-stone-400">Aucune demande en attente.</p>}
      {page?.items.length > 0 && (
        <ul className="space-y-2">
          {page.items.map(item => (
            <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/5 p-3">
              <div className="min-w-0 flex-1 basis-44">
                <p className="break-words text-sm font-semibold">{item.title}</p>
                <p className="text-xs text-stone-400">{[item.detail, Number.isFinite(Date.parse(item.date)) && dateFormat.format(new Date(item.date))].filter(Boolean).join(' · ')}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" disabled={Boolean(busy)} aria-label={`Approuver ${item.title}`} onClick={() => decide(item, 'approve')}
                  className="rounded-lg border border-emerald-400/40 bg-emerald-500/15 px-3 py-2 text-xs font-medium text-emerald-200 hover:bg-emerald-500/25 focus-visible:outline-amber-300 disabled:opacity-50">Approuver</button>
                <button type="button" disabled={Boolean(busy)} aria-label={`Refuser ${item.title}`} onClick={() => decide(item, 'decline')}
                  className="rounded-lg border border-rose-400/40 bg-rose-500/15 px-3 py-2 text-xs font-medium text-rose-200 hover:bg-rose-500/25 focus-visible:outline-amber-300 disabled:opacity-50">Refuser</button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-4 flex flex-wrap gap-2 text-xs">
        <button type="button" disabled={Boolean(busy)} onClick={reload} className="rounded-lg bg-white/10 px-3 py-2 hover:bg-white/15 disabled:opacity-50">Actualiser</button>
        {skip > 0 && <button type="button" disabled={Boolean(busy)} onClick={() => go(-pageSize)} className="rounded-lg bg-white/10 px-3 py-2 hover:bg-white/15 disabled:opacity-50">Précédentes</button>}
        {page?.hasMore && <button type="button" disabled={Boolean(busy)} onClick={() => go(pageSize)} className="rounded-lg bg-white/10 px-3 py-2 hover:bg-white/15 disabled:opacity-50">Suivantes</button>}
      </div>
    </dialog>
  );
}
