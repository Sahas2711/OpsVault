/**
 * Accessible form field wrapper. Always renders a <label> linked to the control
 * by id, plus optional hint text and field-level error text.
 */
export function FormField({ id, label, hint, error, required, children }) {
  const describedBy = [hint ? `${id}-hint` : null, error ? `${id}-error` : null]
    .filter(Boolean)
    .join(' ');
  return (
    <div className={`form-field${error ? ' form-field-error' : ''}`}>
      <label htmlFor={id}>
        {label}
        {required ? <span aria-hidden="true"> *</span> : null}
      </label>
      {typeof children === 'function'
        ? children({ id, 'aria-describedby': describedBy || undefined, 'aria-invalid': error ? 'true' : undefined })
        : children}
      {hint ? (
        <p id={`${id}-hint`} className="field-hint">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className="field-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function errorMap(error) {
  const map = {};
  if (error?.details && Array.isArray(error.details)) {
    for (const detail of error.details) {
      if (!map[detail.field]) map[detail.field] = detail.message;
    }
  }
  return map;
}
