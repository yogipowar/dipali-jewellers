import styles from './Input.module.css';

export default function Input({
  label,
  name,
  type = 'text',
  error,
  helperText,
  required = false,
  iconLeft,
  iconRight,
  className = '',
  multiline = false,
  rows = 3,
  ...props
}) {
  const wrapperClass = [
    styles.inputWrapper,
    iconLeft ? styles.hasIconLeft : '',
    iconRight ? styles.hasIconRight : '',
  ]
    .filter(Boolean)
    .join(' ');

  const fieldClass = [styles.field, error ? styles.error : '', className].filter(Boolean).join(' ');

  return (
    <div className={fieldClass}>
      {label && (
        <label className={styles.label} htmlFor={name}>
          {label}
          {required && <span className={styles.required}>*</span>}
        </label>
      )}
      <div className={wrapperClass}>
        {iconLeft && <span className={styles.iconLeft}>{iconLeft}</span>}
        {multiline ? (
          <textarea
            id={name}
            name={name}
            rows={rows}
            className={`${styles.input} ${styles.textarea}`}
            aria-invalid={Boolean(error)}
            {...props}
          />
        ) : (
          <input
            id={name}
            name={name}
            type={type}
            className={styles.input}
            aria-invalid={Boolean(error)}
            {...props}
          />
        )}
        {iconRight && <span className={styles.iconRight}>{iconRight}</span>}
      </div>
      {error ? (
        <span className={styles.errorText}>{error}</span>
      ) : helperText ? (
        <span className={styles.helper}>{helperText}</span>
      ) : null}
    </div>
  );
}
