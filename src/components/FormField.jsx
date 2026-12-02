import { useId } from 'react';

/**
 * Универсальное поле формы (controlled): label, hint, текст ошибки с aria-invalid / aria-describedby.
 * as: 'input' | 'textarea' | 'select'. Для select передайте <option> как children.
 */
export default function FormField({ label, name, value, onChange, onBlur, error, hint, as = 'input', type = 'text', children, className = '', ...rest }) {
  const id = useId();
  const errId = `${id}-err`;
  const hintId = `${id}-hint`;
  const describedBy = [error ? errId : null, hint ? hintId : null].filter(Boolean).join(' ') || undefined;
  const Tag = as;
  const common = { id, name, value, onChange, onBlur, 'aria-invalid': error ? 'true' : undefined, 'aria-describedby': describedBy, ...rest };

  if (type === 'checkbox') {
    return (
      <div className={`form-field form-field--checkbox ${className}`.trim()}>
        <label className="form-field__checkbox-label" htmlFor={id}>
          <input className="form-field__checkbox" type="checkbox" id={id} name={name} checked={Boolean(value)} onChange={onChange} onBlur={onBlur} aria-invalid={error ? 'true' : undefined} aria-describedby={describedBy} />
          <span>{label}</span>
        </label>
        {error && <p className="form-field__error" id={errId}>{error}</p>}
      </div>
    );
  }

  return (
    <div className={`form-field ${error ? 'has-error' : ''} ${className}`.trim()}>
      <label className="form-field__label" htmlFor={id}>{label}</label>
      {Tag === 'input' ? <input className="form-field__input" type={type} {...common} />
        : Tag === 'textarea' ? <textarea className="form-field__textarea" {...common} />
          : <select className="form-field__select" {...common}>{children}</select>}
      {hint && !error && <small className="form-field__hint" id={hintId}>{hint}</small>}
      {error && <p className="form-field__error" id={errId}>{error}</p>}
    </div>
  );
}
