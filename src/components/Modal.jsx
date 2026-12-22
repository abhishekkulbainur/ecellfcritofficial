import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import useBodyLock from '../hooks/useBodyLock';

// Accessible dialog: closes on Escape, on outside click and with the close button.
export default function Modal({ open, onClose, title, children }) {
  const closeBtn = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  useBodyLock(open);

  useEffect(() => {
    if (!open) return undefined;
    const previouslyFocused = document.activeElement;
    const onKey = (e) => e.key === 'Escape' && onCloseRef.current();
    document.addEventListener('keydown', onKey);
    closeBtn.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      previouslyFocused?.focus?.();
    };
  }, [open]);

  if (!open) return null;
  return createPortal(
    <div className="modal" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal__panel" role="dialog" aria-modal="true" aria-label={title}>
        <button ref={closeBtn} type="button" className="icon-btn modal__close" onClick={onClose} aria-label="Close dialog">
          <X size={20} />
        </button>
        {children}
      </div>
    </div>,
    document.body
  );
}
