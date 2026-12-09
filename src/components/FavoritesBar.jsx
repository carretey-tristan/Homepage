import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Plus, Star, X } from 'lucide-react';
import AdminHover from '../AdminHover.jsx';
import { isVerifiedOnline, ServiceIcon, serviceHref } from '../data/presets.jsx';

export default function FavoritesBar({
  services,
  favorites,
  toggleFavorite,
  isAdmin,
  organizing,
  incidents,
  serviceLayout,
  categories,
  onExpandCategory,
  renderServiceDetails,
  hasServiceDetails,
}) {
  const [managing, setManaging] = useState(false);
  const popoverRef = useRef(null);

  useEffect(() => {
    if (!managing) return;
    const onPointerDown = (e) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target)) {
        setManaging(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setManaging(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [managing]);

  const pinnedServices = favorites
    .map(id => services.find(service => service.id === id))
    .filter(Boolean);

  return (
    <section
      aria-label="Services favoris"
      className="glass-panel relative z-20 flex flex-wrap items-center gap-2 rounded-2xl px-3 py-2 sm:px-4"
    >
      <div className="flex items-center gap-1.5 pr-1 text-xs font-semibold text-stone-300">
        <Star className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
        <span>Favoris</span>
      </div>

      <span className="h-4 w-px bg-white/10" aria-hidden="true" />

      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
        {pinnedServices.length ? (
          pinnedServices.map(service => {
            const href = serviceHref(service, isAdmin);
            const category = categories.find(entry => serviceLayout.groups[entry.id]?.includes(service.id));
            const incident = incidents.find(entry => entry.service === service.id);
            const online = isVerifiedOnline(service);
            const unavailable = service.status === 'INDISPONIBLE';
            const withHover = isAdmin && !organizing && hasServiceDetails(service, incident);
            const Wrapper = withHover ? AdminHover : 'a';

            return (
              <Wrapper
                key={service.id}
                {...(withHover ? { as: 'a', details: renderServiceDetails(service, incident) } : {})}
                href={href || `#category-${category?.id}`}
                target={href ? '_blank' : undefined}
                rel={href ? 'noopener noreferrer' : undefined}
                onClick={href ? undefined : () => category && onExpandCategory(category.id)}
                className="group inline-flex h-8 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-2.5 text-xs font-medium text-stone-200 transition-all hover:border-white/25 hover:bg-white/[0.09] hover:text-white focus-visible:outline-amber-300"
              >
                <span className={`grid h-5 w-5 place-items-center rounded-md border ${service.accentBg || 'border-white/10 bg-white/10 text-stone-200'}`}>
                  <ServiceIcon type={service.iconType} iconImg={service.iconImg} className="h-3 w-3" />
                </span>
                <span className="truncate">{service.name}</span>
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    unavailable ? 'bg-rose-400' : online ? 'bg-emerald-400' : 'bg-stone-500'
                  }`}
                />
                {href && (
                  <ArrowUpRight className="h-3 w-3 text-stone-500 opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
                )}
              </Wrapper>
            );
          })
        ) : (
          <p className="text-xs text-stone-500">
            Épingle tes services les plus utilisés avec l’étoile sur une carte ou via Gérer.
          </p>
        )}
      </div>

      <div ref={popoverRef} className="relative shrink-0">
        <button
          type="button"
          onClick={() => setManaging(v => !v)}
          aria-expanded={managing}
          className={`inline-flex h-8 items-center gap-1.5 rounded-xl border px-2.5 text-xs font-medium transition-colors ${
            managing
              ? 'accent-pill'
              : 'border-white/10 bg-white/[0.04] text-stone-300 hover:border-white/20 hover:bg-white/[0.08] hover:text-white'
          }`}
        >
          {managing ? <X className="h-3.5 w-3.5" aria-hidden="true" /> : <Plus className="h-3.5 w-3.5" aria-hidden="true" />}
          <span>Gérer</span>
        </button>

        {managing && (
          <div className="animate-modal-pop absolute right-0 top-10 z-50 w-64 rounded-2xl border border-white/15 bg-stone-950/95 p-3 shadow-2xl backdrop-blur-xl">
            <p className="mb-2 text-[11px] font-semibold text-stone-300">Épingler dans les favoris</p>
            <div className="grid max-h-64 grid-cols-1 gap-0.5 overflow-y-auto pr-1">
              {services.map(service => {
                const checked = favorites.includes(service.id);
                return (
                  <label
                    key={service.id}
                    className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-xs text-stone-200 transition-colors hover:bg-white/[0.06]"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleFavorite(service.id)}
                      className="h-3.5 w-3.5 rounded accent-amber-400"
                    />
                    <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border ${service.accentBg || 'border-white/10 bg-white/10'}`}>
                      <ServiceIcon type={service.iconType} iconImg={service.iconImg} className="h-3 w-3" />
                    </span>
                    <span className="truncate">{service.name}</span>
                  </label>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
