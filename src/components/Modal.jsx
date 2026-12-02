import { useEffect, useRef } from 'react';
import Icon from './Icon.jsx';

/** Модальное окно на нативном <dialog>: фокус-ловушка, Esc и aria-modal — из коробки. */
export default function Modal({ open, onClose, title, titleId, children, className = '', hideTitle = false }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={`modal ${className}`.trim()}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(e) => { if (e.target === ref.current) onClose(); }}
    >
      {open && (
        <div className="modal__inner">
          <div className="modal__head">
            <h2 id={titleId} className={`modal__title ${hideTitle ? 'visually-hidden' : ''}`}>{title}</h2>
            <button type="button" className="icon-btn" onClick={onClose} aria-label="Закрыть"><Icon name="close" /></button>
          </div>
          {children}
        </div>
      )}
    </dialog>
  );
}
