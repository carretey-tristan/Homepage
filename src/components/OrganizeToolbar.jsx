import React, { useState } from 'react';
import {
  Check,
  ChevronsDownUp,
  ChevronsUpDown,
  CloudUpload,
  Copy,
  Download,
  Eye,
  EyeOff,
  FolderPlus,
  LayoutGrid,
  RotateCcw,
  Undo2,
  Upload,
  X,
} from 'lucide-react';
import { CATEGORY_ICONS, ServiceIcon } from '../data/presets.jsx';

const LAYOUT_PRESETS = [
  { id: 'default', label: 'Équilibré', title: 'Catégories à 50 % et cartes normales' },
  { id: 'compact', label: 'Compact', title: 'Catégories en 3 colonnes (⅓) et cartes compactes S' },
  { id: 'mini', label: 'Mini', title: 'Catégories en 4 colonnes (¼) et tuiles XS ultra-compactes' },
  { id: 'wide', label: 'Plein cadre', title: 'Toutes les catégories en pleine largeur' },
  { id: 'focus', label: 'Focus Médias', title: 'Media Server en vedette en haut' },
];

export default function OrganizeToolbar({
  isAdmin,
  undoCount,
  onUndo,
  onAddCategory,
  onApplyPreset,
  allCollapsed,
  onToggleCollapseAll,
  hiddenServices,
  onUnhideService,
  onUnhideAll,
  onResetLayout,
  onExportJson,
  onImportJson,
  onSaveServer,
  serverSyncState,
  onDone,
}) {
  const [creatingCat, setCreatingCat] = useState(false);
  const [catName, setCatName] = useState('');
  const [catIcon, setCatIcon] = useState('folder');

  const [showHidden, setShowHidden] = useState(false);
  const [showTransfer, setShowTransfer] = useState(false);
  const [importText, setImportText] = useState('');
  const [importError, setImportError] = useState('');
  const [copiedJson, setCopiedJson] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  function submitCategory(e) {
    e.preventDefault();
    if (!catName.trim()) return;
    onAddCategory(catName.trim(), catIcon);
    setCatName('');
    setCatIcon('folder');
    setCreatingCat(false);
  }

  function handleCopyJson() {
    const json = onExportJson();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(json);
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 1800);
    }
  }

  function handleDownloadJson() {
    const json = onExportJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'homepage-layout.json';
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleImport(e) {
    e.preventDefault();
    try {
      const parsed = JSON.parse(importText);
      onImportJson(parsed);
      setImportText('');
      setImportError('');
      setShowTransfer(false);
    } catch {
      setImportError('JSON invalide. Vérifie le format copié.');
    }
  }

  return (
    <div className="mb-4 rounded-2xl border border-amber-300/30 bg-amber-400/[0.06] p-3 shadow-lg">
      {/* Ligne 1 : Creation, prereglages, pliage, actions principales */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300/35 bg-amber-400/15 px-2.5 py-1 text-xs font-semibold text-amber-200">
            <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Studio d’organisation</span>
          </span>

          <button
            type="button"
            onClick={() => { setCreatingCat(v => !v); setShowHidden(false); setShowTransfer(false); }}
            className={`inline-flex h-8 items-center gap-1.5 rounded-xl border px-2.5 text-xs font-medium transition-colors ${
              creatingCat
                ? 'accent-solid border-transparent font-semibold'
                : 'border-white/15 bg-white/[0.06] text-stone-100 hover:bg-white/12'
            }`}
          >
            <FolderPlus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Nouvelle catégorie</span>
          </button>

          {/* Prereglages de disposition */}
          <div className="flex flex-wrap items-center gap-0.5 rounded-xl border border-white/10 bg-black/35 p-0.5">
            {LAYOUT_PRESETS.map(preset => (
              <button
                key={preset.id}
                type="button"
                title={preset.title}
                onClick={() => onApplyPreset(preset.id)}
                className="rounded-lg px-2 py-1 text-[11px] font-medium text-stone-300 transition-colors hover:bg-white/12 hover:text-white"
              >
                {preset.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onToggleCollapseAll}
            title={allCollapsed ? 'Tout déplier' : 'Tout plier'}
            className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-2.5 text-xs text-stone-300 transition-colors hover:bg-white/10 hover:text-white"
          >
            {allCollapsed ? <ChevronsUpDown className="h-3.5 w-3.5" /> : <ChevronsDownUp className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{allCollapsed ? 'Tout déplier' : 'Tout plier'}</span>
          </button>
        </div>

        {/* Droite : Annuler, Masques, JSON, Reset, Publier VPS, Terminer */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onUndo}
            disabled={undoCount === 0}
            title="Annuler la dernière modification (Ctrl+Z)"
            className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.05] px-2.5 text-xs font-medium text-stone-200 transition-colors hover:bg-white/12 disabled:cursor-not-allowed disabled:opacity-35"
          >
            <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Annuler</span>
            {undoCount > 0 && (
              <span className="rounded bg-white/10 px-1 font-mono text-[10px] tabular-nums">{undoCount}</span>
            )}
          </button>

          {hiddenServices.length > 0 && (
            <button
              type="button"
              onClick={() => { setShowHidden(v => !v); setCreatingCat(false); setShowTransfer(false); }}
              className={`inline-flex h-8 items-center gap-1.5 rounded-xl border px-2.5 text-xs font-medium transition-colors ${
                showHidden
                  ? 'border-amber-300/40 bg-amber-300/15 text-amber-100'
                  : 'border-white/12 bg-white/[0.05] text-stone-200 hover:bg-white/12'
              }`}
            >
              <EyeOff className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
              <span>Masqués ({hiddenServices.length})</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => { setShowTransfer(v => !v); setCreatingCat(false); setShowHidden(false); setImportError(''); }}
            title="Exporter ou importer la disposition en JSON"
            className={`inline-flex h-8 items-center gap-1.5 rounded-xl border px-2.5 text-xs font-medium transition-colors ${
              showTransfer
                ? 'border-white/30 bg-white/15 text-white'
                : 'border-white/10 bg-white/[0.04] text-stone-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden md:inline">JSON</span>
          </button>

          {confirmReset ? (
            <div className="inline-flex items-center gap-1 rounded-xl border border-rose-400/40 bg-rose-500/15 px-2 py-1 text-xs">
              <button
                type="button"
                onClick={() => { onResetLayout(); setConfirmReset(false); }}
                className="font-semibold text-rose-200 hover:text-white"
              >
                Confirmer reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                aria-label="Annuler la réinitialisation"
                className="text-stone-400 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              title="Réinitialiser l’ordre, les catégories et les largeurs"
              className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-2.5 text-xs text-stone-300 transition-colors hover:border-rose-400/30 hover:bg-rose-500/10 hover:text-rose-200"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden md:inline">Réinitialiser</span>
            </button>
          )}

          {isAdmin && (
            <button
              type="button"
              onClick={onSaveServer}
              disabled={serverSyncState.status === 'saving'}
              title="Enregistrer cette disposition sur le VPS pour tous tes appareils"
              className={`inline-flex h-8 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-all ${
                serverSyncState.status === 'saved'
                  ? 'border-emerald-400/40 bg-emerald-500/20 text-emerald-200'
                  : serverSyncState.status === 'error'
                    ? 'border-rose-400/40 bg-rose-500/20 text-rose-200'
                    : 'border-emerald-400/30 bg-emerald-500/12 text-emerald-200 hover:bg-emerald-500/22'
              }`}
            >
              {serverSyncState.status === 'saved' ? (
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <CloudUpload className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>
                {serverSyncState.status === 'saving'
                  ? 'Envoi…'
                  : serverSyncState.status === 'saved'
                    ? 'Publié sur VPS'
                    : serverSyncState.status === 'error'
                      ? 'Échec envoi'
                      : 'Publier VPS'}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={onDone}
            className="accent-solid inline-flex h-8 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold shadow-sm transition-opacity hover:opacity-95"
          >
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Terminer</span>
          </button>
        </div>
      </div>

      {/* Panneau de creation d'une categorie personnalisee */}
      {creatingCat && (
        <form onSubmit={submitCategory} className="mt-3 flex flex-wrap items-center gap-2.5 border-t border-white/10 pt-3">
          <input
            type="text"
            autoFocus
            maxLength={40}
            value={catName}
            onChange={e => setCatName(e.target.value)}
            placeholder="Nom de la catégorie (ex. Streaming, Monitoring, Perso…)"
            className="h-9 min-w-[14rem] flex-1 rounded-xl border border-white/15 bg-black/40 px-3 text-xs text-white placeholder-stone-500 focus:border-amber-400/60 focus:outline-none"
          />
          <div className="flex flex-wrap items-center gap-1 rounded-xl border border-white/10 bg-black/35 p-1">
            {CATEGORY_ICONS.map(entry => {
              const IconComp = entry.icon;
              const selected = catIcon === entry.id;
              return (
                <button
                  key={entry.id}
                  type="button"
                  title={entry.label}
                  aria-label={`Icône ${entry.label}`}
                  onClick={() => setCatIcon(entry.id)}
                  className={`grid h-7 w-7 place-items-center rounded-lg transition-colors ${
                    selected ? 'accent-solid' : 'text-stone-400 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <IconComp className="h-3.5 w-3.5" />
                </button>
              );
            })}
          </div>
          <button
            type="submit"
            disabled={!catName.trim()}
            className="accent-solid h-9 rounded-xl px-4 text-xs font-semibold disabled:opacity-40"
          >
            Créer
          </button>
        </form>
      )}

      {/* Panneau des services masques */}
      {showHidden && hiddenServices.length > 0 && (
        <div className="mt-3 border-t border-white/10 pt-3">
          <div className="mb-2 flex items-center justify-between gap-2 text-xs">
            <span className="text-stone-300">Services masqués de la grille :</span>
            <button
              type="button"
              onClick={onUnhideAll}
              className="text-amber-300 hover:text-amber-200 hover:underline"
            >
              Tout réafficher
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {hiddenServices.map(service => (
              <button
                key={service.id}
                type="button"
                onClick={() => onUnhideService(service.id)}
                className="inline-flex items-center gap-2 rounded-xl border border-white/12 bg-black/35 px-2.5 py-1.5 text-xs text-stone-200 transition-colors hover:border-amber-300/40 hover:bg-amber-300/10 hover:text-white"
              >
                <ServiceIcon type={service.iconType} iconImg={service.iconImg} className="h-3.5 w-3.5 text-stone-300" />
                <span>{service.name}</span>
                <Eye className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Panneau Export / Import JSON */}
      {showTransfer && (
        <div className="mt-3 grid grid-cols-1 gap-3 border-t border-white/10 pt-3 md:grid-cols-2">
          <div className="flex flex-col justify-between gap-2 rounded-xl border border-white/10 bg-black/30 p-3">
            <div>
              <p className="text-xs font-semibold text-stone-100">Exporter la disposition</p>
              <p className="mt-0.5 text-[11px] text-stone-400">
                Copie ou télécharge l’ordre des catégories, largeurs et services masqués.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleCopyJson}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.08] px-3 py-1.5 text-xs font-medium text-white hover:bg-white/15"
              >
                {copiedJson ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedJson ? 'Copié' : 'Copier JSON'}</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadJson}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.08] px-3 py-1.5 text-xs font-medium text-white hover:bg-white/15"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Télécharger .json</span>
              </button>
            </div>
          </div>

          <form onSubmit={handleImport} className="flex flex-col gap-2 rounded-xl border border-white/10 bg-black/30 p-3">
            <p className="text-xs font-semibold text-stone-100">Importer un JSON</p>
            <textarea
              rows={2}
              value={importText}
              onChange={e => setImportText(e.target.value)}
              placeholder='Colle ici le JSON exporté ({"order":[...], ...})'
              className="w-full resize-none rounded-lg border border-white/12 bg-black/45 p-2 font-mono text-[11px] text-stone-200 placeholder-stone-500 focus:border-amber-400/50 focus:outline-none"
            />
            {importError && <p className="text-[11px] text-rose-300">{importError}</p>}
            <button
              type="submit"
              disabled={!importText.trim()}
              className="accent-solid inline-flex w-fit items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold disabled:opacity-40"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Appliquer</span>
            </button>
          </form>
        </div>
      )}

      {/* Indication discrete */}
      <p className="mt-2 text-[11px] text-stone-400">
        Glisse n’importe quelle carte ou catégorie, réduis les groupes jusqu’à ¼ ou les cartes en XS/S, ou tire sur la poignée ‹› vers la gauche.
        {serverSyncState.message && (
          <span className={`ml-2 font-medium ${serverSyncState.status === 'error' ? 'text-rose-300' : 'text-emerald-300'}`}>
            · {serverSyncState.message}
          </span>
        )}
      </p>
    </div>
  );
}
