import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, Film, Image as ImageIcon, X } from 'lucide-react';
import { ratioToNumber } from '../utils';
import useBodyLock from '../hooks/useBodyLock';
import Media from './Media';

// Full-screen viewer. Arrow keys and touch swipes move between items, Escape closes.
export default function Lightbox({ items, index, onClose, onNavigate }) {
  const item = items[index];
  const closeBtn = useRef(null);
  const touchStartX = useRef(null);
  const touchStartY = useRef(null);
  const handlers = useRef({});
  handlers.current = { onClose, onNavigate, index, count: items.length };
  useBodyLock(true);

  useEffect(() => {
    const previouslyFocused = document.activeElement;
    const onKey = (e) => {
      const h = handlers.current;
      if (e.key === 'Escape') h.onClose();
      if (e.key === 'ArrowRight') h.onNavigate((h.index + 1) % h.count);
      if (e.key === 'ArrowLeft') h.onNavigate((h.index - 1 + h.count) % h.count);
    };
    document.addEventListener('keydown', onKey);
    closeBtn.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      previouslyFocused?.focus?.();
    };
  }, []);

  if (!item) return null;
  const isVideo = item.type === 'video';
  const ratio = ratioToNumber(item.ratio);
  const go = (delta) => onNavigate((index + delta + items.length) % items.length);

  const onTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };
  const onTouchEnd = (e) => {
    if (touchStartX.current === null || items.length < 2) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    touchStartX.current = null;
    touchStartY.current = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      go(dx < 0 ? 1 : -1);
    }
  };

  let visual;
  if (isVideo && item.embedUrl) {
    visual = <iframe className="lightbox__frame" src={item.embedUrl} title={item.caption} allowFullScreen />;
  } else if (isVideo && item.videoSrc) {
    visual = <video className="lightbox__video" src={item.videoSrc} controls autoPlay />;
  } else {
    visual = <Media src={item.src} alt={item.caption} label={isVideo ? 'Video placeholder' : 'Image placeholder'} ratio={item.ratio} icon={isVideo ? Film : ImageIcon} fit="contain" />;
  }

  return createPortal(
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={`${item.caption}, ${index + 1} of ${items.length}`}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <button ref={closeBtn} type="button" className="icon-btn lightbox__close" onClick={onClose} aria-label="Close viewer"><X size={22} /></button>
      {items.length > 1 && (
        <>
          <button type="button" className="icon-btn lightbox__nav lightbox__nav--prev" onClick={() => go(-1)} aria-label="Previous item"><ChevronLeft size={24} /></button>
          <button type="button" className="icon-btn lightbox__nav lightbox__nav--next" onClick={() => go(1)} aria-label="Next item"><ChevronRight size={24} /></button>
        </>
      )}
      <figure className="lightbox__figure">
        <div className="lightbox__media" style={{ '--ratio': ratio }}>{visual}</div>
        <figcaption>
          <strong>{item.caption}</strong>
          <span>{item.event}</span>
          <span className="lightbox__count">{index + 1} / {items.length}{items.length > 1 ? ' · Swipe' : ''}</span>
        </figcaption>
      </figure>
    </div>,
    document.body
  );
}
