import React, { useEffect, useState } from 'react';
import { Lock, LogOut, ShieldCheck, X } from 'lucide-react';

export default function AdminAccess({ onSession, openTrigger = 0 }) {
  const [authenticated, setAuthenticated] = useState(false);
  const [opened, setOpened] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const update = value => {
    setAuthenticated(value);
    onSession(value);
  };

  useEffect(() => {
    if (openTrigger > 0 && !authenticated) {
      setError('');
      setOpened(true);
    }
  }, [openTrigger, authenticated]);

  useEffect(() => {
    let active = true;
    const check = async () => {
      try {
        const response = await fetch('/api/admin/session', { cache: 'no-store' });
        const data = await response.json();
        if (active) {
          setAuthenticated(!!data.authenticated);
          onSession(!!data.authenticated);
        }
      } catch {
        if (active) {
          setAuthenticated(false);
          onSession(false);
        }
      }
    };
    check();
    const timer = setInterval(check, 60000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [onSession]);

  useEffect(() => {
    if (!opened) return;
    const onKey = (e) => {
      if (e.key === 'Escape' && !busy) {
        setOpened(false);
        setPassword('');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [opened, busy]);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Connexion impossible');
      update(true);
      setPassword('');
      setOpened(false);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    try {
      const response = await fetch('/api/admin/logout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{}',
      });
      if (!response.ok) throw new Error('Déconnexion impossible');
      update(false);
      setError('');
    } catch {
      setError('Déconnexion impossible. Réessaie.');
    }
  }

  return (
    <>
      <div className="flex items-center gap-2 text-xs">
        {error && !opened && <span role="alert" className="text-rose-300">{error}</span>}
        <button
          type="button"
          onClick={authenticated ? logout : () => { setError(''); setOpened(true); }}
          title={authenticated ? 'Connecté en mode admin (cliquer pour se déconnecter)' : 'Ouvrir la connexion administrateur'}
          className={`inline-flex h-9 items-center gap-2 rounded-xl border px-3 font-medium transition-all focus-visible:outline-amber-300 ${
            authenticated
              ? 'border-emerald-400/30 bg-emerald-500/12 text-emerald-200 hover:bg-emerald-500/20'
              : 'border-white/12 bg-white/[0.05] text-stone-200 hover:border-white/25 hover:bg-white/[0.10]'
          }`}
        >
          {authenticated ? (
            <>
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
              <span className="hidden sm:inline">Admin</span>
              <LogOut className="h-3.5 w-3.5 text-stone-400" aria-hidden="true" />
            </>
          ) : (
            <>
              <Lock className="h-3.5 w-3.5" style={{ color: 'var(--accent-strong)' }} aria-hidden="true" />
              <span className="hidden sm:inline">Connexion</span>
            </>
          )}
        </button>
      </div>

      {opened && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          onClick={() => { if (!busy) { setOpened(false); setPassword(''); } }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-title"
            onClick={e => e.stopPropagation()}
            className="animate-modal-pop w-full max-w-sm max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-2xl border border-white/15 bg-stone-950/95 p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="grid h-9 w-9 place-items-center rounded-xl border border-amber-400/25 bg-amber-400/10 text-amber-300">
                  <Lock className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h2 id="admin-title" className="text-base font-semibold text-white">Espace administrateur</h2>
                  <p className="text-[11px] text-stone-400">Session persistante sur ce navigateur</p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Fermer"
                onClick={() => { setOpened(false); setPassword(''); }}
                className="grid h-8 w-8 place-items-center rounded-lg text-stone-400 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-stone-400">
              Débloque les détails au survol, le patrimoine, la modération Jellyseerr et le SSO vers Tdarr et Maintainerr.
            </p>
            <form onSubmit={submit} className="mt-5 space-y-4">
              <label className="block text-xs font-medium text-stone-300">
                Mot de passe administrateur
                <input
                  autoFocus
                  required
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="mt-2 w-full rounded-xl border border-white/15 bg-white/[0.05] px-3.5 py-2.5 text-sm text-white placeholder-stone-500 transition-colors focus:border-amber-400/60 focus:outline-none"
                />
              </label>
              {error && <p role="alert" className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">{error}</p>}
              <button
                type="submit"
                disabled={busy}
                className="accent-solid w-full rounded-xl px-4 py-2.5 text-sm font-semibold shadow-lg transition-opacity hover:opacity-95 disabled:opacity-50"
              >
                {busy ? 'Connexion…' : 'Se connecter'}
              </button>
            </form>
          </section>
        </div>
      )}
    </>
  );
}
