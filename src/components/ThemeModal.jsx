import React, { useState } from 'react';
import { Check, Eye, Palette, Sliders, Sparkles, Trash2, X } from 'lucide-react';
import { ACCENT_PRESETS } from '../data/presets.jsx';

export default function ThemeModal({
  open,
  onClose,
  wallpapers,
  currentBgId,
  onSelectWallpaper,
  onAddCustomWallpaper,
  onRemoveCustomWallpaper,
  accentId,
  onSelectAccent,
  glassBlur,
  onChangeGlassBlur,
  glassOpacity,
  onChangeGlassOpacity,
}) {
  const [activeCategory, setActiveCategory] = useState('Tous');
  const [customUrl, setCustomUrl] = useState('');
  const [urlError, setUrlError] = useState('');

  if (!open) return null;

  const categories = ['Tous', ...new Set(wallpapers.map(w => w.tag).filter(Boolean))];
  const filtered = wallpapers.filter(w => activeCategory === 'Tous' || w.tag === activeCategory);

  function applyCustomUrl(e) {
    e.preventDefault();
    const trimmed = customUrl.trim();
    if (!trimmed) return;
    try {
      const parsed = new URL(trimmed);
      if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error('bad');
    } catch {
      setUrlError('Saisis une URL http(s) valide.');
      return;
    }
    setUrlError('');
    onAddCustomWallpaper(trimmed);
    setCustomUrl('');
  }

  return (
    <div
      className="fixed inset-0 z-[125] flex items-center justify-center bg-black/75 p-3 backdrop-blur-md sm:p-6"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="theme-modal-title"
        onClick={e => e.stopPropagation()}
        className="animate-modal-pop flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-white/15 bg-stone-950/95 text-stone-100 shadow-2xl"
      >
        <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-2xl border border-white/12 bg-white/[0.06]" style={{ color: 'var(--accent-strong)' }}>
              <Palette className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 id="theme-modal-title" className="text-base font-semibold text-white sm:text-lg">
                Apparence & Thèmes
              </h2>
              <p className="text-xs text-stone-400">
                Personnalise la couleur d’accent, le verre dépoli et l’arrière-plan
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-white/[0.05] text-stone-300 transition-colors hover:bg-white/15 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-6 overflow-y-auto p-5 sm:p-6">
          {/* Couleur d'accent + Reglages verre */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <p className="mb-3 flex items-center gap-2 text-xs font-semibold text-stone-200">
                <Sparkles className="h-3.5 w-3.5" style={{ color: 'var(--accent-strong)' }} aria-hidden="true" />
                <span>Couleur d’accent</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {ACCENT_PRESETS.map(preset => {
                  const active = preset.id === accentId;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => onSelectAccent(preset.id)}
                      className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-medium transition-all ${
                        active
                          ? 'border-white/35 bg-white/12 text-white shadow-sm'
                          : 'border-white/10 bg-white/[0.03] text-stone-300 hover:border-white/20 hover:bg-white/[0.07]'
                      }`}
                    >
                      <span
                        className="h-3 w-3 rounded-full ring-2 ring-white/15"
                        style={{ backgroundColor: preset.hex }}
                      />
                      <span>{preset.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <p className="mb-3 flex items-center gap-2 text-xs font-semibold text-stone-200">
                <Sliders className="h-3.5 w-3.5" style={{ color: 'var(--accent-strong)' }} aria-hidden="true" />
                <span>Surface Liquid Glass</span>
              </p>
              <div className="space-y-3 text-xs">
                <label className="block">
                  <div className="mb-1 flex justify-between text-[11px] text-stone-400">
                    <span>Intensité du flou</span>
                    <span className="font-mono text-stone-200 tabular-nums">{glassBlur} px</span>
                  </div>
                  <input
                    type="range"
                    min="4"
                    max="24"
                    step="2"
                    value={glassBlur}
                    onChange={e => onChangeGlassBlur(Number(e.target.value))}
                    style={{ accentColor: 'var(--accent-strong)' }}
                    className="h-1.5 w-full cursor-pointer"
                  />
                </label>
                <label className="block">
                  <div className="mb-1 flex justify-between text-[11px] text-stone-400">
                    <span>Opacité des panneaux</span>
                    <span className="font-mono text-stone-200 tabular-nums">{glassOpacity} %</span>
                  </div>
                  <input
                    type="range"
                    min="36"
                    max="82"
                    step="2"
                    value={glassOpacity}
                    onChange={e => onChangeGlassOpacity(Number(e.target.value))}
                    style={{ accentColor: 'var(--accent-strong)' }}
                    className="h-1.5 w-full cursor-pointer"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Filtres de fonds */}
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-1.5">
              {categories.map(cat => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`rounded-xl border px-3 py-1 text-xs font-medium transition-all ${
                    activeCategory === cat
                      ? 'accent-solid border-transparent font-semibold shadow-sm'
                      : 'border-white/10 bg-white/[0.04] text-stone-300 hover:bg-white/[0.09]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map(preset => {
                const isSelected = preset.id === currentBgId;
                return (
                  <div
                    key={preset.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => onSelectWallpaper(preset.id)}
                    onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelectWallpaper(preset.id); } }}
                    className={`group relative cursor-pointer overflow-hidden rounded-2xl border transition-all duration-200 ${
                      isSelected
                        ? 'border-emerald-400 ring-2 ring-emerald-500/35'
                        : 'border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div className="relative h-28 w-full overflow-hidden bg-stone-950">
                      {preset.kind === 'mesh' ? (
                        <div className="h-full w-full transition-transform duration-500 group-hover:scale-105" style={{ background: preset.preview }} />
                      ) : (
                        <img
                          src={preset.url}
                          alt={preset.name}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          style={{ filter: `brightness(${preset.brightness || 0.7})` }}
                          loading="lazy"
                        />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-stone-950/85 via-transparent to-transparent" />

                      {preset.tag && (
                        <span className="absolute left-2.5 top-2.5 rounded-md border border-white/10 bg-black/60 px-2 py-0.5 font-mono text-[10px] text-stone-200 backdrop-blur-md">
                          {preset.tag}
                        </span>
                      )}

                      {isSelected && (
                        <span className="absolute right-2.5 top-2.5 flex items-center gap-1 rounded-full bg-emerald-400 px-2 py-0.5 text-[10px] font-bold text-stone-950 shadow">
                          <Check className="h-3 w-3 stroke-[3]" />
                          <span>ACTIF</span>
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t border-white/5 bg-stone-900/90 px-3 py-2.5">
                      <p className={`truncate text-xs font-medium ${isSelected ? 'text-emerald-300' : 'text-stone-200 group-hover:text-white'}`}>
                        {preset.name}
                      </p>
                      <div className="flex shrink-0 items-center gap-1">
                        {preset.custom && (
                          <button
                            type="button"
                            onClick={e => { e.stopPropagation(); onRemoveCustomWallpaper(preset.id); }}
                            aria-label={`Supprimer ${preset.name}`}
                            className="grid h-6 w-6 place-items-center rounded-lg bg-white/[0.06] text-stone-400 hover:bg-rose-500/20 hover:text-rose-300"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        )}
                        <span className={`grid h-6 w-6 place-items-center rounded-lg ${
                          isSelected ? 'bg-emerald-500/20 text-emerald-300' : 'bg-white/[0.05] text-stone-400'
                        }`}>
                          {isSelected ? <Check className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* URL personnalisee persistante */}
          <form onSubmit={applyCustomUrl} className="border-t border-white/10 pt-4">
            <label className="mb-2 block text-xs font-medium text-stone-300">
              Ajouter un fond personnalisé par URL (sauvegardé localement) :
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                placeholder="https://images.unsplash.com/..."
                value={customUrl}
                onChange={e => setCustomUrl(e.target.value)}
                className="flex-1 rounded-xl border border-white/10 bg-white/[0.05] px-3 py-2 font-mono text-xs text-white placeholder-stone-500 focus:border-amber-400/50 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!customUrl.trim()}
                className="accent-solid rounded-xl px-4 py-2 text-xs font-semibold transition-opacity hover:opacity-95 disabled:opacity-40"
              >
                Appliquer
              </button>
            </div>
            {urlError && <p className="mt-1.5 text-xs text-rose-300">{urlError}</p>}
          </form>
        </div>
      </div>
    </div>
  );
}
