import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  CornerDownLeft,
  Eye,
  GripVertical,
  Lock,
  Palette,
  RefreshCw,
  RotateCcw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { isVerifiedOnline, resolveShortcutBrand, ServiceIcon, serviceHref, SHORTCUT_ICONS } from '../data/presets.jsx';

export default function CommandPalette({
  open,
  onClose,
  services,
  shortcuts,
  isAdmin,
  organizing,
  onRefresh,
  onOpenTheme,
  onToggleOrganizing,
  onResetLayout,
  onOpenJellyseerr,
  onOpenAdminLogin,
  onSelectWidget,
}) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = [];

    for (const service of services) {
      const href = serviceHref(service, isAdmin);
      if (!href) continue;
      const hay = `${service.name} ${service.subtitle} ${service.category} ${service.id}`.toLowerCase();
      if (!q || hay.includes(q)) {
        list.push({
          id: `svc-${service.id}`,
          group: 'Services',
          title: service.name,
          subtitle: service.subtitle,
          badge: service.ping != null ? `${service.ping} ms` : null,
          online: isVerifiedOnline(service),
          unavailable: service.status === 'INDISPONIBLE',
          icon: <ServiceIcon type={service.iconType} iconImg={service.iconImg} className="h-4 w-4" />,
          iconClass: service.accentBg || 'bg-white/10 border-white/15 text-stone-200',
          external: true,
          run: () => window.open(href, '_blank', 'noopener,noreferrer'),
        });
      }
    }

    for (const sc of shortcuts) {
      const hay = `${sc.name} ${sc.category || ''} ${sc.url}`.toLowerCase();
      if (!q || hay.includes(q)) {
        const brand = resolveShortcutBrand(sc);
        const presetIcon = brand ? SHORTCUT_ICONS[brand] : null;
        list.push({
          id: `sc-${sc.id}`,
          group: 'Raccourcis Web',
          title: sc.name,
          subtitle: sc.category || sc.url.replace(/^https?:\/\//, ''),
          icon: presetIcon ? presetIcon.svg : <Bookmark className="h-3.5 w-3.5" />,
          iconClass: presetIcon ? presetIcon.bg : 'bg-sky-500/15 border-sky-400/25 text-sky-300',
          external: true,
          run: () => window.open(sc.url, '_blank', 'noopener,noreferrer'),
        });
      }
    }

    const actions = [
      {
        id: 'act-refresh',
        title: 'Actualiser les flux en direct',
        subtitle: 'Relancer la collecte API et télémétrie',
        keywords: 'refresh reload actualiser flux stats',
        icon: <RefreshCw className="h-3.5 w-3.5" />,
        iconClass: 'bg-emerald-500/15 border-emerald-400/25 text-emerald-300',
        run: onRefresh,
      },
      {
        id: 'act-theme',
        title: 'Changer le thème et le fond',
        subtitle: 'Couleur d’accent, fond d’écran et intensité du verre',
        keywords: 'theme wallpaper fond couleur apparence',
        icon: <Palette className="h-3.5 w-3.5" />,
        iconClass: 'bg-amber-500/15 border-amber-400/25 text-amber-300',
        run: onOpenTheme,
      },
      {
        id: 'act-organize',
        title: organizing ? 'Quitter le mode organisation' : 'Organiser la grille de services',
        subtitle: 'Déplacer les cartes et ajuster les largeurs',
        keywords: 'organiser layout grille drag resize',
        icon: <GripVertical className="h-3.5 w-3.5" />,
        iconClass: 'bg-white/10 border-white/15 text-stone-200',
        run: onToggleOrganizing,
      },
      {
        id: 'act-reset-layout',
        title: 'Réinitialiser la disposition de la grille',
        subtitle: 'Revenir à l’ordre et aux largeurs par défaut',
        keywords: 'reset reinitialiser grille layout defaut',
        icon: <RotateCcw className="h-3.5 w-3.5" />,
        iconClass: 'bg-white/10 border-white/15 text-stone-300',
        run: onResetLayout,
      },
      {
        id: 'act-notes',
        title: 'Ouvrir le pense-bête rapide',
        subtitle: 'Afficher l’onglet Notes dans le panneau latéral',
        keywords: 'notes memo pense-bete',
        icon: <Sparkles className="h-3.5 w-3.5" />,
        iconClass: 'bg-violet-500/15 border-violet-400/25 text-violet-300',
        run: () => onSelectWidget('notes'),
      },
    ];

    if (isAdmin) {
      actions.unshift({
        id: 'act-jellyseerr',
        title: 'Modérer les demandes Jellyseerr',
        subtitle: 'Approuver ou refuser les demandes en attente',
        keywords: 'jellyseerr demandes valider approuver refuser',
        icon: <Eye className="h-3.5 w-3.5" />,
        iconClass: 'bg-indigo-500/15 border-indigo-400/25 text-indigo-300',
        run: onOpenJellyseerr,
      });
    } else {
      actions.unshift({
        id: 'act-admin',
        title: 'Connexion administrateur',
        subtitle: 'Débloquer le patrimoine, les détails et le SSO',
        keywords: 'admin login connexion mot de passe',
        icon: <Lock className="h-3.5 w-3.5" />,
        iconClass: 'bg-amber-500/15 border-amber-400/25 text-amber-300',
        run: onOpenAdminLogin,
      });
    }

    for (const action of actions) {
      const hay = `${action.title} ${action.subtitle} ${action.keywords}`.toLowerCase();
      if (!q || hay.includes(q)) {
        list.push({ ...action, group: 'Actions' });
      }
    }

    return list;
  }, [
    query,
    services,
    shortcuts,
    isAdmin,
    organizing,
    onRefresh,
    onOpenTheme,
    onToggleOrganizing,
    onResetLayout,
    onOpenJellyseerr,
    onOpenAdminLogin,
    onSelectWidget,
  ]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const activeEl = listRef.current?.querySelector(`[data-idx="${activeIndex}"]`);
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, open]);

  if (!open) return null;

  function runItem(item) {
    onClose();
    item.run?.();
  }

  function onKeyDown(event) {
    if (event.key === 'Escape') {
      event.preventDefault();
      onClose();
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex(i => (items.length ? (i + 1) % items.length : 0));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex(i => (items.length ? (i - 1 + items.length) % items.length : 0));
    } else if (event.key === 'Enter' && items[activeIndex]) {
      event.preventDefault();
      runItem(items[activeIndex]);
    }
  }

  let lastGroup = null;

  return (
    <div
      className="fixed inset-0 z-[130] flex items-start justify-center bg-black/70 px-3 pt-[min(14vh,6.5rem)] pb-6 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Palette de commandes"
        onClick={e => e.stopPropagation()}
        onKeyDown={onKeyDown}
        className="animate-modal-pop flex max-h-[min(72vh,34rem)] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-stone-950/95 shadow-[0_32px_90px_rgba(0,0,0,0.8)]"
      >
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5">
          <Search className="h-4 w-4 shrink-0 text-stone-400" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Aller vers un service, ouvrir un site ou lancer une action…"
            className="min-w-0 flex-1 bg-transparent text-sm text-white placeholder-stone-500 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Effacer la recherche"
              className="rounded-md p-1 text-stone-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
          <kbd className="rounded-md border border-white/12 bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] text-stone-400">
            ESC
          </kbd>
        </div>

        <div ref={listRef} className="overflow-y-auto p-2">
          {!items.length && (
            <p className="px-3 py-8 text-center text-xs text-stone-400">
              Aucun résultat pour « {query} ».
            </p>
          )}
          {items.map((item, idx) => {
            const showGroup = item.group !== lastGroup;
            lastGroup = item.group;
            const selected = idx === activeIndex;
            return (
              <React.Fragment key={item.id}>
                {showGroup && (
                  <p className="px-2.5 pt-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-stone-500 first:pt-1">
                    {item.group}
                  </p>
                )}
                <button
                  type="button"
                  data-idx={idx}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => runItem(item)}
                  className={`flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors ${
                    selected ? 'bg-white/[0.09] text-white' : 'text-stone-300 hover:bg-white/[0.05]'
                  }`}
                >
                  <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg border ${item.iconClass}`}>
                    {item.icon}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-xs font-semibold text-stone-100">{item.title}</span>
                      {item.group === 'Services' && (
                        <span
                          className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                            item.unavailable ? 'bg-rose-400' : item.online ? 'bg-emerald-400' : 'bg-stone-500'
                          }`}
                        />
                      )}
                    </div>
                    <p className="truncate text-[11px] text-stone-400">{item.subtitle}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {item.badge && (
                      <span className="font-mono text-[10px] text-stone-400 tabular-nums">{item.badge}</span>
                    )}
                    {item.external ? (
                      <ArrowUpRight className="h-3.5 w-3.5 text-stone-500" aria-hidden="true" />
                    ) : selected ? (
                      <CornerDownLeft className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                    ) : null}
                  </div>
                </button>
              </React.Fragment>
            );
          })}
        </div>

        <div className="flex items-center justify-between border-t border-white/10 bg-white/[0.02] px-4 py-2 text-[10px] text-stone-400">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <kbd className="rounded border border-white/12 bg-white/[0.06] px-1 font-mono">↑↓</kbd> Naviguer
            </span>
            <span className="flex items-center gap-1">
              <kbd className="rounded border border-white/12 bg-white/[0.06] px-1 font-mono">↵</kbd> Ouvrir
            </span>
          </div>
          <span className="font-mono">{items.length} résultats</span>
        </div>
      </div>
    </div>
  );
}
