import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export default function AdminHover({ as: Trigger = 'button', children, details, onActivate, disclosure, ...props }) {
  const id = useId();
  const anchor = useRef(null);
  const panel = useRef(null);
  const surface = useRef(null);
  const closeTimer = useRef(null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [pinned, setPinned] = useState(false);
  const open = hovered || focused || pinned;

  function dismiss() {
    clearTimeout(closeTimer.current);
    setHovered(false);
    setFocused(false);
    setPinned(false);
  }

  function enter(event) {
    if (event.pointerType !== 'mouse') return;
    clearTimeout(closeTimer.current);
    setHovered(true);
  }

  function leave(event) {
    if (event.pointerType !== 'mouse') return;
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setHovered(false), 170);
  }

  useEffect(() => () => clearTimeout(closeTimer.current), []);

  useLayoutEffect(() => {
    if (!open) return;
    function place() {
      if (!anchor.current || !panel.current || !surface.current) return;
      const rect = anchor.current.getBoundingClientRect();
      const box = panel.current;
      const width = document.documentElement.clientWidth;
      const height = window.innerHeight;
      if (rect.bottom <= 0 || rect.top >= height) {
        box.style.visibility = 'hidden';
        return;
      }
      const gap = 8;
      const below = height - rect.bottom - gap - 8;
      const above = rect.top - gap - 8;
      const up = surface.current.scrollHeight + 2 > below && above > below;
      surface.current.style.maxHeight = `${Math.max(0, up ? above : below)}px`;
      const center = rect.left + rect.width / 2;
      const left = Math.max(8, Math.min(center - box.offsetWidth / 2, width - box.offsetWidth - 8));
      box.dataset.side = up ? 'above' : 'below';
      box.style.setProperty('--hover-arrow', `${Math.max(15, Math.min(center - left, box.offsetWidth - 15))}px`);
      box.style.left = `${left}px`;
      box.style.top = `${up ? rect.top - box.offsetHeight - gap : rect.bottom + gap}px`;
      box.style.visibility = 'visible';
    }
    place();
    const observer = new ResizeObserver(place);
    observer.observe(anchor.current);
    observer.observe(panel.current);
    window.addEventListener('scroll', place, { capture: true, passive: true });
    window.addEventListener('resize', place);
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', place, true);
      window.removeEventListener('resize', place);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function outside(event) {
      if (!anchor.current?.contains(event.target) && !panel.current?.contains(event.target)) dismiss();
    }
    function escape(event) {
      if (event.key === 'Escape') dismiss();
    }
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  return (
    <>
      <Trigger {...props} ref={anchor} aria-describedby={open ? id : undefined}
        aria-expanded={disclosure ? open : props['aria-expanded']}
        {...(Trigger === 'button' ? {
          type: 'button',
          onClick: () => {
            if (onActivate) {
              dismiss();
              onActivate();
            } else {
              setHovered(false);
              setFocused(false);
              setPinned(value => !value);
            }
          },
        } : {})}
        onPointerEnter={enter} onPointerLeave={leave}
        onFocus={event => setFocused(event.currentTarget.matches(':focus-visible'))}
        onBlur={() => { setFocused(false); setPinned(false); }}>
        {children}
      </Trigger>
      {open && createPortal(
        <div ref={panel} id={id} role="tooltip" style={{ visibility: 'hidden' }}
          onPointerEnter={enter} onPointerLeave={leave}
          className="admin-hover fixed z-[100] w-max min-w-[min(15rem,calc(100vw-1rem))] max-w-[min(21rem,calc(100vw-1rem))] break-words text-xs leading-relaxed text-stone-300">
          <div ref={surface} className="admin-hover-surface overflow-y-auto overscroll-contain rounded-2xl p-3.5">{details}</div>
        </div>, document.body)}
    </>
  );
}
