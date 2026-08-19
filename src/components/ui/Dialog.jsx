import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import styles from './Dialog.module.css';

export default function Dialog({
  isOpen,
  onClose,
  title,
  children,
  size = 'md',
}) {
  const titleId = useId();
  const overlayRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key !== 'Escape') return;
      const overlays = document.querySelectorAll('[data-dialog-overlay]');
      const top = overlays[overlays.length - 1];
      if (top === overlayRef.current) onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      const openCount = document.querySelectorAll('[data-dialog-overlay]').length;
      if (openCount <= 1) {
        document.body.style.overflow = '';
      }
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const stackIndex = document.querySelectorAll('[data-dialog-overlay]').length;

  return createPortal(
    <div
      ref={overlayRef}
      className={styles.overlay}
      style={{ zIndex: 1000 + stackIndex * 100 }}
      onClick={onClose}
      role="presentation"
      data-dialog-overlay="true"
    >
      <div
        className={`${styles.dialog} ${styles[size] || styles.md}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.header}>
          <h2 id={titleId} className={styles.title}>
            {title}
          </h2>
          <button type="button" className={styles.close} onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>
        <div className={styles.body}>{children}</div>
      </div>
    </div>,
    document.body
  );
}
