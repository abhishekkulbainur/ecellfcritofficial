import { useEffect, useRef } from 'react';

/**
 * Subtle Indian Rupee (₹) ambient canvas background.
 * Drifting translucent ₹ coin-rings, delicate Rupee glyphs & growth lines.
 * Automatically adapts between Light parchment (emerald/brass) and Dark vault (mint/gold).
 */
export default function AmbientBackground({ className = '' }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let width = 0;
    let height = 0;
    let symbols = [];
    let isVisible = true;
    let isDark = document.documentElement.dataset.theme === 'dark';

    const getPalette = () => (isDark
      ? {
          emerald: 'rgba(52, 211, 153,',
          gold: 'rgba(224, 180, 90,',
          ringAlpha: 0.14,
          glyphAlpha: 0.2,
          lineAlpha: 0.11,
        }
      : {
          emerald: 'rgba(22, 101, 52,',
          gold: 'rgba(176, 125, 43,',
          ringAlpha: 0.13,
          glyphAlpha: 0.16,
          lineAlpha: 0.09,
        });

    const init = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      if (!rect) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const isMobile = width < 720;
      const count = isMobile ? 10 : 18;

      symbols = Array.from({ length: count }, (_, idx) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vy: -(0.14 + Math.random() * 0.22), // gentle upward wealth/growth drift
        vx: (Math.random() - 0.5) * 0.1,
        size: (isMobile ? 14 : 18) + Math.random() * (isMobile ? 12 : 18),
        isGold: idx % 2 === 0,
        hasRing: idx % 3 === 0,
        phase: Math.random() * Math.PI * 2,
        rot: (Math.random() - 0.5) * 0.18,
      }));
    };

    const draw = (time) => {
      ctx.clearRect(0, 0, width, height);
      const pal = getPalette();
      const t = time * 0.001;

      if (!reducedMotion) {
        for (let i = 0; i < symbols.length; i += 1) {
          const s = symbols[i];
          s.y += s.vy;
          s.x += s.vx + Math.sin(t * 0.55 + s.phase) * 0.06;
          if (s.y < -42) {
            s.y = height + 40;
            s.x = Math.random() * width;
          }
          if (s.x < -40) s.x = width + 40;
          if (s.x > width + 40) s.x = -40;
        }
      }

      // Soft hairline trend connections between nearby symbols
      ctx.lineWidth = 0.85;
      const maxDist = width < 720 ? 115 : 165;
      for (let i = 0; i < symbols.length; i += 1) {
        const a = symbols[i];
        for (let j = i + 1; j < symbols.length; j += 1) {
          const b = symbols[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dSq = dx * dx + dy * dy;
          if (dSq < maxDist * maxDist) {
            const fade = 1 - Math.sqrt(dSq) / maxDist;
            ctx.strokeStyle = `${pal.gold} ${(fade * pal.lineAlpha).toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // Draw translucent ₹ glyphs & coin rings
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let i = 0; i < symbols.length; i += 1) {
        const s = symbols[i];
        const pulse = reducedMotion ? 1 : 0.72 + Math.sin(t * 1.1 + s.phase) * 0.28;
        const base = s.isGold ? pal.gold : pal.emerald;

        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(reducedMotion ? s.rot : s.rot + Math.sin(t * 0.4 + s.phase) * 0.08);

        if (s.hasRing) {
          ctx.strokeStyle = `${base} ${(pal.ringAlpha * pulse).toFixed(3)})`;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.arc(0, 0, s.size * 0.82, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = `${base} ${(pal.ringAlpha * 0.55 * pulse).toFixed(3)})`;
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.arc(0, 0, s.size * 0.68, 0, Math.PI * 2);
          ctx.stroke();
        }

        ctx.font = `600 ${Math.round(s.size)}px 'Space Grotesk', system-ui, sans-serif`;
        ctx.fillStyle = `${base} ${(pal.glyphAlpha * pulse).toFixed(3)})`;
        ctx.fillText('₹', 0, 1);

        ctx.restore();
      }
    };

    const loop = (time) => {
      if (isVisible) draw(time);
      if (!reducedMotion) rafId = window.requestAnimationFrame(loop);
    };

    init();
    draw(0);
    if (!reducedMotion) rafId = window.requestAnimationFrame(loop);

    const themeObs = new MutationObserver(() => {
      isDark = document.documentElement.dataset.theme === 'dark';
      if (reducedMotion || !isVisible) draw(0);
    });
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    const observer = 'IntersectionObserver' in window
      ? new IntersectionObserver(([entry]) => { isVisible = entry.isIntersecting; })
      : null;
    observer?.observe(canvas);

    let resizeTimer;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        init();
        if (reducedMotion) draw(0);
      }, 150);
    };
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
      themeObs.disconnect();
      observer?.disconnect();
    };
  }, []);

  return <canvas ref={canvasRef} className={`ambient-canvas ${className}`} aria-hidden="true" />;
}
