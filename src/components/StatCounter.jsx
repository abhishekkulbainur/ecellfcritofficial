import { useEffect, useRef, useState } from 'react';

// Counts up once when scrolled into view. Shows the final number straight away
// for visitors who prefer reduced motion, and updates cleanly if API data changes `value`.
export default function StatCounter({ value, suffix = '' }) {
  const ref = useRef(null);
  const animatedRef = useRef(false);
  const [shown, setShown] = useState(value);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !('IntersectionObserver' in window) || animatedRef.current) {
      setShown(value);
      return undefined;
    }

    setShown(0);
    let frame;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      animatedRef.current = true;
      observer.disconnect();
      const start = performance.now();
      const tick = (now) => {
        const t = Math.min((now - start) / 1200, 1);
        setShown(Math.round(value * (1 - (1 - t) ** 3)));
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    });
    if (ref.current) observer.observe(ref.current);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value]);

  return (
    <span ref={ref}>
      {shown}
      {suffix}
    </span>
  );
}
