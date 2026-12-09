import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronsLeftRight,
  EyeOff,
  GripVertical,
  Pencil,
  Trash2,
} from 'lucide-react';
import {
  deleteCategory,
  moveCardStep,
  moveCardToGroup,
  moveCategoryStep,
  moveInLayout,
  setItemWidth,
  toggleHiddenService,
  updateCategory,
} from './service-layout.mjs';
import { CATEGORY_ICONS, getCategoryIcon, isVerifiedOnline } from './data/presets.jsx';

const CATEGORY_WIDTH_OPTIONS = [
  { value: '1/4', label: '¼', title: 'Quart de largeur (25 %)' },
  { value: '1/3', label: '⅓', title: 'Tiers de largeur (33 %)' },
  { value: '1/2', label: '½', title: 'Demi-largeur (50 %)' },
  { value: '2/3', label: '⅔', title: 'Deux tiers (66 %)' },
  { value: 'full', label: 'Max', title: 'Pleine largeur (100 %)' },
];

const CARD_WIDTH_OPTIONS = [
  { value: 'xs', label: 'XS', title: 'Mini tuile (ultra-compact)' },
  { value: 'sm', label: 'S', title: 'Carte compacte' },
  { value: '1', label: '1×', title: 'Taille normale' },
  { value: '2', label: '2×', title: 'Double largeur' },
  { value: 'full', label: 'Max', title: 'Pleine largeur' },
];

const CATEGORY_RESIZE_STEPS = ['1/4', '1/3', '1/2', '2/3', '3/4', 'full'];
const CARD_RESIZE_STEPS = ['xs', 'sm', '1', '2', '3', 'full'];

const WIDTH_LABELS = {
  '1/4': '¼ (25%)',
  '1/3': '⅓ (33%)',
  '1/2': '½ (50%)',
  '2/3': '⅔ (66%)',
  '3/4': '¾ (75%)',
  xs: 'XS Mini',
  sm: 'S Compact',
  '1': '1×',
  '2': '2×',
  '3': '3×',
  full: 'Max',
};

function dropTarget(source, x, y) {
  const element = document.elementFromPoint(x, y);
  const section = element?.closest('[data-layout-category]');
  if (!section) return null;
  const group = section.dataset.layoutCategory;
  if (source.kind === 'category') return { kind: 'category', id: group };
  const card = element.closest('[data-layout-card]');
  return { kind: 'card', group, id: card?.dataset.layoutCard };
}

export default function ServiceGrid({
  categories,
  defaultCategories,
  services,
  visibleServiceIds,
  layout,
  setLayout,
  organizing,
  collapsed,
  toggleCategory,
  renderCard,
}) {
  const gesture = useRef(null);
  const resizeGesture = useRef(null);
  const categoryGrid = useRef(null);
  const [drag, setDrag] = useState(null);
  const [resizePreview, setResizePreview] = useState(null);
  const [announcement, setAnnouncement] = useState('');
  const [editingCatId, setEditingCatId] = useState(null);
  const [editingLabel, setEditingLabel] = useState('');
  const [iconPickerCatId, setIconPickerCatId] = useState(null);

  const byId = Object.fromEntries(services.map(service => [service.id, service]));
  const hiddenSet = new Set(layout.hidden || []);
  const isFiltered = Boolean(visibleServiceIds);

  useEffect(() => () => cancelAnimationFrame(gesture.current?.frame), []);

  useEffect(() => {
    if (!organizing) {
      setEditingCatId(null);
      setIconPickerCatId(null);
    }
  }, [organizing]);

  useLayoutEffect(() => {
    const grid = categoryGrid.current;
    if (!grid || typeof ResizeObserver === 'undefined') return;
    const sections = Array.from(grid.children);
    const fit = section => {
      const height = section.getBoundingClientRect().height;
      section.style.gridRowEnd = `span ${Math.ceil((height + 14) / 4)}`;
    };
    let frameId = null;
    const observer = new ResizeObserver(entries => {
      const targets = entries.map(entry => entry.target);
      cancelAnimationFrame(frameId);
      frameId = requestAnimationFrame(() => {
        for (const target of targets) fit(target);
      });
    });
    for (const section of sections) {
      fit(section);
      observer.observe(section, { box: 'border-box' });
    }
    grid.dataset.packed = '';
    return () => {
      cancelAnimationFrame(frameId);
      observer.disconnect();
    };
  }, [layout.order, layout.groups, layout.widths, layout.hidden, visibleServiceIds, collapsed, organizing, editingCatId, iconPickerCatId]);

  function move(source, target) {
    setLayout(current => moveInLayout(current, source, target));
    setAnnouncement(`${source.label} déplacé.`);
  }

  function begin(event, source) {
    if (!event.isPrimary || event.button !== 0 || gesture.current) return;
    const { clientX: x, clientY: y, pointerId } = event;
    event.currentTarget.setPointerCapture(pointerId);
    gesture.current = { source, pointerId, x, y, startX: x, startY: y, active: false };
  }

  function beginCardSurfaceDrag(event, source) {
    if (!organizing) return;
    if (event.target.closest('button, select, input, a, label')) return;
    begin(event, source);
  }

  function scrollDuringDrag() {
    const current = gesture.current;
    if (!current?.active) return;
    const edge = 72;
    const delta = current.y < edge ? -Math.ceil((edge - current.y) / 4)
      : current.y > window.innerHeight - edge ? Math.ceil((current.y - window.innerHeight + edge) / 4) : 0;
    if (delta) {
      const before = window.scrollY;
      window.scrollBy(0, delta);
      if (window.scrollY !== before) updatePreview(current);
    }
    current.frame = requestAnimationFrame(scrollDuringDrag);
  }

  function updatePreview(current) {
    setDrag({
      source: current.source,
      x: current.x,
      y: current.y,
      target: dropTarget(current.source, current.x, current.y),
    });
  }

  function pointerMove(event) {
    const current = gesture.current;
    if (!current || event.pointerId !== current.pointerId) return;
    current.x = event.clientX;
    current.y = event.clientY;
    if (!current.active) {
      if (Math.hypot(current.x - current.startX, current.y - current.startY) < 6) return;
      current.active = true;
      current.frame = requestAnimationFrame(scrollDuringDrag);
    }
    updatePreview(current);
  }

  function finish(event, commit) {
    const current = gesture.current;
    if (!current || event.pointerId !== current.pointerId) return;
    gesture.current = null;
    cancelAnimationFrame(current.frame);
    setDrag(null);
    if (commit && current.active) {
      const target = dropTarget(current.source, event.clientX, event.clientY);
      if (target) move(current.source, target);
    }
  }

  function keyboardMove(event, source) {
    const step = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[event.key];
    if (!step) return;
    event.preventDefault();
    if (source.kind === 'category') {
      const id = layout.order[layout.order.indexOf(source.id) + step];
      if (id) move(source, { kind: 'category', id });
    } else if (event.shiftKey) {
      const group = layout.order[layout.order.indexOf(source.group) + step];
      if (!group) return;
      move(source, { kind: 'card', group });
      requestAnimationFrame(() => document.getElementById(`move-card-${source.id}`)?.focus());
    } else {
      const group = layout.groups[source.group];
      const id = group[group.indexOf(source.id) + step];
      if (id) move(source, { kind: 'card', group: source.group, id });
    }
  }

  function handle(source, compact = false) {
    return (
      <button
        type="button"
        id={`move-${source.kind}-${source.id}`}
        aria-label={`Déplacer ${source.label}`}
        title={`Glisser pour déplacer ${source.label}`}
        className={`flex touch-none cursor-grab select-none items-center justify-center rounded-lg border border-amber-300/30 bg-amber-300/12 text-amber-200 transition-colors hover:bg-amber-300/22 focus-visible:outline-amber-300 active:cursor-grabbing ${
          compact ? 'h-6 w-6' : 'h-8 w-7'
        }`}
        onPointerDown={event => begin(event, source)}
        onPointerMove={pointerMove}
        onPointerUp={event => finish(event, true)}
        onPointerCancel={event => finish(event, false)}
        onLostPointerCapture={event => finish(event, false)}
        onKeyDown={event => keyboardMove(event, source)}
      >
        <GripVertical className={compact ? 'h-3.5 w-3.5' : 'h-4 w-4'} aria-hidden="true" />
      </button>
    );
  }

  function displayedWidth(kind, id) {
    if (resizePreview?.kind === kind && resizePreview.id === id) return resizePreview.width;
    const saved = layout.widths?.[kind]?.[id];
    if (kind === 'categories') {
      if (!saved || saved === '1') return '1/2';
      if (saved === '2') return '2/3';
      if (saved === '3') return '3/4';
      return saved;
    }
    return saved ?? '1';
  }

  function resizeScale(kind) {
    return kind === 'categories' ? CATEGORY_RESIZE_STEPS : CARD_RESIZE_STEPS;
  }

  function resizeMetrics(handleEl, kind, id) {
    const item = handleEl.closest(kind === 'cards' ? '[data-layout-card]' : '[data-layout-category]');
    const parentWidth = item.parentElement?.getBoundingClientRect().width || 600;
    const scale = resizeScale(kind);
    const currentWidth = displayedWidth(kind, id);
    const index = Math.max(0, scale.indexOf(currentWidth));
    const stepPx = Math.max(54, Math.round(parentWidth / (kind === 'categories' ? 7 : 6)));
    return { scale, index, stepPx };
  }

  function saveWidth(kind, id, width, label) {
    setLayout(current => setItemWidth(current, kind, id, width));
    setAnnouncement(`${label} : ${WIDTH_LABELS[width] || width}.`);
  }

  function beginResize(event, kind, id) {
    if (!event.isPrimary || event.button !== 0 || gesture.current || resizeGesture.current) return;
    const metrics = resizeMetrics(event.currentTarget, kind, id);
    event.currentTarget.setPointerCapture(event.pointerId);
    resizeGesture.current = { ...metrics, kind, id, pointerId: event.pointerId, startX: event.clientX };
  }

  function updateResize(event, isFinish, label) {
    const current = resizeGesture.current;
    if (!current || event.pointerId !== current.pointerId) return;
    const deltaSteps = Math.round((event.clientX - current.startX) / current.stepPx);
    const nextIdx = Math.max(0, Math.min(current.scale.length - 1, current.index + deltaSteps));
    const width = current.scale[nextIdx];
    if (isFinish) {
      resizeGesture.current = null;
      setResizePreview(null);
      if (nextIdx !== current.index) saveWidth(current.kind, current.id, width, label);
    } else {
      setResizePreview(nextIdx !== current.index ? { kind: current.kind, id: current.id, width } : null);
    }
  }

  function cancelResize(event) {
    if (resizeGesture.current?.pointerId !== event.pointerId) return;
    resizeGesture.current = null;
    setResizePreview(null);
  }

  function keyboardResize(event, kind, id, label) {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const { scale, index } = resizeMetrics(event.currentTarget, kind, id);
    const nextIdx = event.key === 'Home'
      ? 0
      : event.key === 'End'
        ? scale.length - 1
        : Math.max(0, Math.min(scale.length - 1, index + (event.key === 'ArrowRight' ? 1 : -1)));
    saveWidth(kind, id, scale[nextIdx], label);
  }

  function resizeHandle(kind, id, label) {
    const activePreview = resizePreview?.kind === kind && resizePreview.id === id ? resizePreview.width : null;
    return (
      <button
        type="button"
        aria-label={`Redimensionner ${label}`}
        title="Tirer vers la gauche pour réduire, vers la droite pour agrandir"
        className={`${kind === 'cards' ? 'card-resize' : 'category-resize'} absolute -right-2 z-40 h-9 w-5 touch-none cursor-ew-resize select-none items-center justify-center rounded-md border border-amber-300/40 bg-stone-950 text-amber-200 hover:bg-stone-800 focus-visible:outline-amber-300`}
        onPointerDown={event => beginResize(event, kind, id)}
        onPointerMove={event => updateResize(event, false, label)}
        onPointerUp={event => updateResize(event, true, label)}
        onPointerCancel={cancelResize}
        onLostPointerCapture={cancelResize}
        onKeyDown={event => keyboardResize(event, kind, id, label)}
      >
        <ChevronsLeftRight className="h-3 w-3" aria-hidden="true" />
        {activePreview && (
          <span className="pointer-events-none absolute -top-7 right-0 whitespace-nowrap rounded-md border border-amber-300/50 bg-stone-950 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-200 shadow-lg">
            {WIDTH_LABELS[activePreview] || activePreview}
          </span>
        )}
      </button>
    );
  }

  function commitRename(catId) {
    if (editingLabel.trim()) {
      setLayout(current => updateCategory(current, catId, { label: editingLabel.trim() }, defaultCategories));
    }
    setEditingCatId(null);
  }

  const orderedCategories = categories.filter(cat => {
    if (organizing) return true;
    const cardsInCat = (layout.groups[cat.id] || []).filter(key => byId[key] && !hiddenSet.has(key));
    if (!cardsInCat.length && cat.custom) return false;
    if (!isFiltered) return cardsInCat.length > 0 || !cat.custom;
    return cardsInCat.some(key => visibleServiceIds.has(key));
  });

  const dragTargetCategoryLabel = drag?.target
    ? categories.find(c => c.id === (drag.target.kind === 'category' ? drag.target.id : drag.target.group))?.label
    : null;

  return (
    <>
      <p className="sr-only" aria-live="polite">{announcement}</p>

      {!orderedCategories.length && (
        <div className="rounded-2xl border border-white/10 bg-white/[0.02] px-4 py-10 text-center text-xs text-stone-400">
          Aucun service ne correspond au filtre actif.
        </div>
      )}

      <div className="service-grid-frame min-w-0">
        <div ref={categoryGrid} className="service-category-grid grid min-w-0 items-start gap-3.5">
          {orderedCategories.map((category, catIdx) => {
            const { id, label, iconId, custom } = category;
            const Icon = getCategoryIcon(iconId);
            const allCards = (layout.groups[id] || [])
              .map(key => byId[key])
              .filter(s => s && !hiddenSet.has(s.id));
            const cards = isFiltered && !organizing
              ? allCards.filter(s => visibleServiceIds.has(s.id))
              : allCards;
            const onlineInCat = cards.filter(isVerifiedOnline).length;
            const hasDownInCat = cards.some(s => s.status === 'INDISPONIBLE');
            const expanded = organizing ? true : !collapsed.includes(id);
            const target = drag?.target;
            const categoryTarget = target?.kind === 'category'
              ? target.id === id
              : target?.group === id && !target.id;
            const categorySource = drag?.source.kind === 'category' && drag.source.id === id;
            const catWidth = displayedWidth('categories', id);

            return (
              <section
                key={id}
                id={`category-${id}`}
                data-layout-category={id}
                data-layout-width={catWidth}
                className={`service-category relative min-w-0 scroll-mt-4 rounded-2xl border transition-all ${
                  categoryTarget || resizePreview?.id === id
                    ? 'border-amber-300 bg-amber-300/[0.07] ring-2 ring-amber-300/70'
                    : organizing
                      ? 'border-amber-300/20 bg-white/[0.028]'
                      : 'border-white/[0.08] bg-white/[0.02]'
                } ${categorySource ? 'opacity-45' : ''}`}
              >
                {/* En-tete de categorie */}
                {organizing ? (
                  <div className="relative flex flex-col gap-2 px-2.5 py-2.5">
                    {/* Ligne 1 : Grip + Icone + Titre complet + Supprimer */}
                    <div className="flex min-w-0 items-center gap-1.5">
                      {handle({ kind: 'category', id, label }, true)}

                      <button
                        type="button"
                        onClick={() => setIconPickerCatId(curr => (curr === id ? null : id))}
                        title="Changer l’icône"
                        aria-label={`Changer l’icône de ${label}`}
                        className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-white/12 bg-white/[0.05] transition-colors hover:border-amber-300/40 hover:bg-amber-300/10"
                        style={{ color: 'var(--accent-strong)' }}
                      >
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>

                      {editingCatId === id ? (
                        <form
                          onSubmit={e => { e.preventDefault(); commitRename(id); }}
                          className="flex min-w-0 flex-1 items-center gap-1"
                        >
                          <input
                            type="text"
                            autoFocus
                            maxLength={40}
                            value={editingLabel}
                            onChange={e => setEditingLabel(e.target.value)}
                            onBlur={() => commitRename(id)}
                            onKeyDown={e => { if (e.key === 'Escape') setEditingCatId(null); }}
                            className="h-7 min-w-0 flex-1 rounded-lg border border-amber-300/50 bg-black/50 px-2 text-xs font-semibold text-white focus:outline-none"
                          />
                          <button
                            type="submit"
                            aria-label="Valider le nom"
                            className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30"
                          >
                            <Check className="h-3.5 w-3.5" />
                          </button>
                        </form>
                      ) : (
                        <button
                          type="button"
                          onDoubleClick={() => { setEditingCatId(id); setEditingLabel(label); }}
                          onClick={() => { setEditingCatId(id); setEditingLabel(label); }}
                          title="Cliquer pour renommer"
                          className="group/title flex min-w-0 flex-1 items-center gap-1.5 rounded-lg px-1 py-0.5 text-left text-[11px] font-semibold uppercase tracking-wide text-stone-100 hover:bg-white/[0.06]"
                        >
                          <span className="truncate">{label}</span>
                          <Pencil className="h-3 w-3 shrink-0 text-stone-500 transition-colors group-hover/title:text-amber-300" aria-hidden="true" />
                        </button>
                      )}

                      {custom && (
                        <button
                          type="button"
                          onClick={() => setLayout(curr => deleteCategory(curr, id))}
                          title="Supprimer cette catégorie (les cartes sont conservées)"
                          aria-label={`Supprimer la catégorie ${label}`}
                          className="grid h-6 w-6 shrink-0 place-items-center rounded-lg border border-rose-500/25 bg-rose-500/10 text-rose-300 transition-colors hover:bg-rose-500/25 hover:text-white"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      )}
                    </div>

                    {/* Ligne 2 : Fleches ordre + Boutons largeur (ne compresse jamais le titre) */}
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <div className="flex items-center rounded-lg border border-white/10 bg-black/35 p-0.5">
                        <button
                          type="button"
                          disabled={catIdx === 0}
                          onClick={() => setLayout(curr => moveCategoryStep(curr, id, -1))}
                          title="Déplacer avant"
                          aria-label={`Déplacer ${label} avant`}
                          className="grid h-6 w-6 place-items-center rounded text-stone-300 hover:bg-white/10 hover:text-white disabled:opacity-25"
                        >
                          <ArrowLeft className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          disabled={catIdx === orderedCategories.length - 1}
                          onClick={() => setLayout(curr => moveCategoryStep(curr, id, 1))}
                          title="Déplacer après"
                          aria-label={`Déplacer ${label} après`}
                          className="grid h-6 w-6 place-items-center rounded text-stone-300 hover:bg-white/10 hover:text-white disabled:opacity-25"
                        >
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      </div>

                      <div className="flex items-center rounded-lg border border-white/10 bg-black/35 p-0.5 font-mono text-[10px]">
                        {CATEGORY_WIDTH_OPTIONS.map(opt => (
                          <button
                            key={opt.value}
                            type="button"
                            title={opt.title}
                            onClick={() => saveWidth('categories', id, opt.value, label)}
                            className={`rounded px-1.5 py-0.5 font-semibold transition-colors ${
                              catWidth === opt.value
                                ? 'accent-solid'
                                : 'text-stone-400 hover:bg-white/10 hover:text-white'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {resizeHandle('categories', id, label)}

                    {iconPickerCatId === id && (
                      <div className="flex w-full flex-wrap items-center gap-1 rounded-xl border border-white/12 bg-stone-950/95 p-2">
                        {CATEGORY_ICONS.map(entry => {
                          const ChoiceIcon = entry.icon;
                          const active = entry.id === iconId;
                          return (
                            <button
                              key={entry.id}
                              type="button"
                              title={entry.label}
                              onClick={() => {
                                setLayout(curr => updateCategory(curr, id, { iconId: entry.id }, defaultCategories));
                                setIconPickerCatId(null);
                              }}
                              className={`grid h-7 w-7 place-items-center rounded-lg transition-colors ${
                                active ? 'accent-solid' : 'text-stone-300 hover:bg-white/10 hover:text-white'
                              }`}
                            >
                              <ChoiceIcon className="h-3.5 w-3.5" />
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="relative flex flex-wrap items-center gap-1 pr-1">
                    <h3 className="min-w-0 flex-1">
                      <button
                        type="button"
                        aria-expanded={expanded}
                        aria-controls={`services-${id}`}
                        onClick={() => toggleCategory(id)}
                        className="flex min-h-10 w-full items-center gap-2 rounded-2xl px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-wide text-stone-200 transition-colors enabled:hover:bg-white/[0.04] focus-visible:outline-amber-300"
                      >
                        <Icon className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--accent-strong)' }} aria-hidden="true" />
                        <span className="min-w-0 flex-1 truncate">{label}</span>
                        <span className={`shrink-0 rounded-full border px-1.5 py-0.5 font-mono text-[10px] font-medium tabular-nums ${
                          hasDownInCat
                            ? 'border-rose-400/30 bg-rose-500/12 text-rose-300'
                            : onlineInCat === cards.length && cards.length > 0
                              ? 'border-emerald-400/20 bg-emerald-500/10 text-emerald-300'
                              : 'border-white/10 bg-white/[0.04] text-stone-400'
                        }`}>
                          {onlineInCat}/{cards.length}
                        </span>
                        <ChevronDown
                          className={`h-3.5 w-3.5 shrink-0 text-stone-400 motion-safe:transition-transform ${expanded ? 'rotate-180' : ''}`}
                          aria-hidden="true"
                        />
                      </button>
                    </h3>
                  </div>
                )}

                {/* Grille des cartes de la categorie */}
                <div id={`services-${id}`} hidden={!expanded}>
                  {expanded && (
                    <div className="service-card-grid grid min-w-0 gap-2.5 border-t border-white/[0.06] p-2.5 sm:gap-3 sm:p-3">
                      {cards.map((service, cardIdx) => {
                        const cardTarget = target?.kind === 'card' && target.id === service.id;
                        const cardSource = drag?.source.kind === 'card' && drag.source.id === service.id;
                        const cardWidth = displayedWidth('cards', service.id);
                        const cardDragSource = { kind: 'card', id: service.id, group: id, label: service.name };

                        return (
                          <div
                            key={service.id}
                            data-layout-card={service.id}
                            data-layout-width={cardWidth}
                            onPointerDown={organizing ? e => beginCardSurfaceDrag(e, cardDragSource) : undefined}
                            onPointerMove={organizing ? pointerMove : undefined}
                            onPointerUp={organizing ? e => finish(e, true) : undefined}
                            onPointerCancel={organizing ? e => finish(e, false) : undefined}
                            onLostPointerCapture={organizing ? e => finish(e, false) : undefined}
                            className={`relative flex min-w-0 flex-col rounded-2xl transition-all ${
                              organizing ? 'cursor-grab active:cursor-grabbing' : ''
                            } ${
                              cardTarget || resizePreview?.id === service.id
                                ? 'ring-2 ring-amber-300 scale-[1.01]'
                                : ''
                            } ${cardSource ? 'opacity-40 scale-[0.98]' : ''}`}
                          >
                            {/* Barre de controle rapide sur chaque carte en mode organisation */}
                            {organizing && (
                              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1 rounded-xl border border-amber-300/20 bg-stone-950/85 px-2 py-1 text-[10px]">
                                <div className="flex items-center gap-1">
                                  {handle(cardDragSource, true)}
                                  <button
                                    type="button"
                                    disabled={cardIdx === 0}
                                    onClick={() => setLayout(curr => moveCardStep(curr, id, service.id, -1))}
                                    title="Déplacer avant"
                                    aria-label={`Déplacer ${service.name} avant`}
                                    className="grid h-6 w-6 place-items-center rounded-md bg-white/[0.05] text-stone-300 hover:bg-white/12 hover:text-white disabled:opacity-25"
                                  >
                                    <ArrowLeft className="h-3 w-3" />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={cardIdx === cards.length - 1}
                                    onClick={() => setLayout(curr => moveCardStep(curr, id, service.id, 1))}
                                    title="Déplacer après"
                                    aria-label={`Déplacer ${service.name} après`}
                                    className="grid h-6 w-6 place-items-center rounded-md bg-white/[0.05] text-stone-300 hover:bg-white/12 hover:text-white disabled:opacity-25"
                                  >
                                    <ArrowRight className="h-3 w-3" />
                                  </button>
                                </div>

                                <div className="flex flex-wrap items-center gap-1">
                                  <select
                                    aria-label={`Catégorie de ${service.name}`}
                                    title="Déplacer vers une autre catégorie"
                                    value={id}
                                    onChange={e => setLayout(curr => moveCardToGroup(curr, id, service.id, e.target.value))}
                                    className="h-6 max-w-[7.5rem] cursor-pointer rounded-md border border-white/12 bg-stone-900 px-1.5 text-[10px] text-stone-200 focus:border-amber-300/60 focus:outline-none"
                                  >
                                    {categories.map(catOpt => (
                                      <option key={catOpt.id} value={catOpt.id}>{catOpt.label}</option>
                                    ))}
                                  </select>

                                  <div className="flex items-center rounded-md border border-white/10 bg-black/40 p-0.5 font-mono">
                                    {CARD_WIDTH_OPTIONS.map(opt => (
                                      <button
                                        key={opt.value}
                                        type="button"
                                        title={opt.title}
                                        onClick={() => saveWidth('cards', service.id, opt.value, service.name)}
                                        className={`rounded px-1 py-0.5 text-[9px] font-semibold transition-colors ${
                                          cardWidth === opt.value
                                            ? 'accent-solid'
                                            : 'text-stone-400 hover:bg-white/10 hover:text-white'
                                        }`}
                                      >
                                        {opt.label}
                                      </button>
                                    ))}
                                  </div>

                                  <button
                                    type="button"
                                    onClick={() => setLayout(curr => toggleHiddenService(curr, service.id))}
                                    title={`Masquer ${service.name}`}
                                    aria-label={`Masquer ${service.name}`}
                                    className="grid h-6 w-6 place-items-center rounded-md bg-white/[0.05] text-stone-400 hover:bg-rose-500/20 hover:text-rose-200"
                                  >
                                    <EyeOff className="h-3 w-3" />
                                  </button>
                                </div>
                              </div>
                            )}

                            {renderCard(service, null, cardWidth)}
                            {organizing && resizeHandle('cards', service.id, service.name)}
                          </div>
                        );
                      })}

                      {!cards.length && (
                        <div className={`col-span-full rounded-xl border border-dashed px-4 py-6 text-center text-xs ${
                          categoryTarget
                            ? 'border-amber-300 bg-amber-300/10 text-amber-100'
                            : 'border-white/12 text-stone-400'
                        }`}>
                          {organizing ? 'Glisse une carte ici ou utilise le menu d’une carte pour l’ajouter.' : 'Aucun service.'}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      </div>

      {/* Fantome de glisser-deposer */}
      {drag && createPortal(
        <div
          aria-hidden="true"
          className="pointer-events-none fixed z-[200] flex max-w-64 items-center gap-2 rounded-xl border border-amber-300/60 bg-stone-950/95 px-3 py-2 text-xs font-semibold text-amber-100 shadow-[0_18px_40px_rgba(0,0,0,0.75)] backdrop-blur-md"
          style={{
            left: Math.max(8, Math.min(drag.x + 14, window.innerWidth - 260)),
            top: Math.max(8, Math.min(drag.y + 14, window.innerHeight - 50)),
          }}
        >
          <GripVertical className="h-3.5 w-3.5 shrink-0 text-amber-300" />
          <span className="truncate">{drag.source.label}</span>
          {dragTargetCategoryLabel && (
            <span className="shrink-0 rounded bg-amber-300/15 px-1.5 py-0.5 font-mono text-[10px] text-amber-200">
              → {dragTargetCategoryLabel}
            </span>
          )}
        </div>,
        document.body,
      )}
    </>
  );
}
