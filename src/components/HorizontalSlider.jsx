import { Children, useEffect, useRef, useState } from 'react';

/**
 * Auto-sliding horizontal carousel on both mobile and desktop
 * (scroll-snap + smooth loop + pause on hover/touch/focus/off-screen).
 *
 * Pass `staticDesktop` to switch a 2-item block (like Vision & Mission)
 * into a clean static 2-column grid on desktop.
 */
export default function HorizontalSlider({
  children,
  variant = 'card',
  desktopGrid = '',
  staticDesktop = false,
  label = 'Scrollable items',
  showDots = true,
  autoPlay = true,
  autoInterval = 3400,
  className = '',
  id,
  role,
  ariaLabelledBy,
}) {
  const trackRef = useRef(null);
  const pausedUntilRef = useRef(0);
  const hoveringRef = useRef(false);
  const visibleRef = useRef(false);
  const activeRef = useRef(0);
  const [active, setActive] = useState(0);
  const [canSlide, setCanSlide] = useState(false);
  const items = Children.toArray(children);
  const count = items.length;

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  useEffect(() => {
    setActive(0);
    activeRef.current = 0;
    if (trackRef.current) trackRef.current.scrollLeft = 0;
  }, [count]);

  const getStep = (el) => {
    const first = el.firstElementChild;
    if (!first) return 0;
    const style = window.getComputedStyle(el);
    const gap = parseFloat(style.columnGap || style.gap) || 12;
    return first.getBoundingClientRect().width + gap;
  };

  const scrollToIndex = (idx, behavior = 'smooth') => {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 4) return;
    const step = getStep(el);
    const targetLeft = idx >= count - 1
      ? maxScroll
      : Math.max(0, Math.min(maxScroll, idx * step));
    el.scrollTo({ left: targetLeft, behavior });
    setActive(idx);
    activeRef.current = idx;
  };

  // Detect whether track overflows horizontally (controls dots visibility)
  useEffect(() => {
    const el = trackRef.current;
    if (!el) return undefined;
    const check = () => setCanSlide(el.scrollWidth - el.clientWidth > 8);
    check();
    window.addEventListener('resize', check, { passive: true });
    return () => window.removeEventListener('resize', check);
  }, [count, staticDesktop]);

  // Track active dot from manual/auto scroll
  useEffect(() => {
    const el = trackRef.current;
    if (!el || count <= 1) return undefined;

    let raf = 0;
    const onScroll = () => {
      window.cancelAnimationFrame(raf);
      raf = window.requestAnimationFrame(() => {
        const step = getStep(el);
        const maxScroll = el.scrollWidth - el.clientWidth;
        if (step <= 0 || maxScroll <= 4) {
          setActive(0);
          return;
        }
        const ratio = el.scrollLeft / maxScroll;
        const idx = ratio > 0.94
          ? count - 1
          : Math.min(count - 1, Math.max(0, Math.round(el.scrollLeft / step)));
        setActive(idx);
        activeRef.current = idx;
      });
    };

    el.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(raf);
      el.removeEventListener('scroll', onScroll);
    };
  }, [count]);

  // Pause when off-screen
  useEffect(() => {
    const el = trackRef.current;
    if (!el || !('IntersectionObserver' in window)) {
      visibleRef.current = true;
      return undefined;
    }
    const obs = new IntersectionObserver(
      ([entry]) => { visibleRef.current = entry.isIntersecting; },
      { threshold: 0.2 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Auto-advance timer (runs on BOTH mobile and desktop wherever track overflows)
  useEffect(() => {
    if (!autoPlay || count <= 1) return undefined;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return undefined;

    const pause = (ms = 4800) => {
      pausedUntilRef.current = Date.now() + ms;
    };

    const el = trackRef.current;
    const onInteract = () => pause(5000);
    const onEnter = () => { hoveringRef.current = true; };
    const onLeave = () => { hoveringRef.current = false; pause(1500); };

    el?.addEventListener('touchstart', onInteract, { passive: true });
    el?.addEventListener('pointerdown', onInteract, { passive: true });
    el?.addEventListener('focusin', onInteract);
    el?.addEventListener('mouseenter', onEnter);
    el?.addEventListener('mouseleave', onLeave);

    const startDelay = 1200 + Math.floor(Math.random() * 1100);
    let intervalId = 0;

    const tick = () => {
      if (!el || !visibleRef.current || hoveringRef.current) return;
      if (document.hidden || Date.now() < pausedUntilRef.current) return;
      const maxScroll = el.scrollWidth - el.clientWidth;
      if (maxScroll <= 8) return;

      const isAtEnd = el.scrollLeft >= maxScroll - 8;
      const nextIdx = isAtEnd ? 0 : (activeRef.current + 1) % count;
      scrollToIndex(nextIdx, 'smooth');
    };

    const timeoutId = window.setTimeout(() => {
      intervalId = window.setInterval(tick, autoInterval);
    }, startDelay);

    return () => {
      window.clearTimeout(timeoutId);
      window.clearInterval(intervalId);
      el?.removeEventListener('touchstart', onInteract);
      el?.removeEventListener('pointerdown', onInteract);
      el?.removeEventListener('focusin', onInteract);
      el?.removeEventListener('mouseenter', onEnter);
      el?.removeEventListener('mouseleave', onLeave);
    };
  }, [autoPlay, autoInterval, count]);

  return (
    <div className={`slider slider--${variant}${staticDesktop ? ' slider--static-desktop' : ''} ${className}`}>
      <div
        ref={trackRef}
        id={id}
        role={role}
        aria-labelledby={ariaLabelledBy}
        aria-label={ariaLabelledBy ? undefined : label}
        className={`slider__track ${desktopGrid}`}
      >
        {items.map((child, idx) => (
          <div className="slider__item" key={child?.key ?? idx}>
            {child}
          </div>
        ))}
      </div>

      {showDots && canSlide && count > 1 && count <= 10 && (
        <div className="slider__dots" aria-hidden="true">
          {items.map((_, idx) => (
            <button
              key={idx}
              type="button"
              tabIndex={-1}
              className={`slider__dot${active === idx ? ' is-active' : ''}`}
              onClick={() => {
                pausedUntilRef.current = Date.now() + 5000;
                scrollToIndex(idx, 'smooth');
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
