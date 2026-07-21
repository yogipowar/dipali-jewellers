import { ChevronDown } from 'lucide-react';
import styles from './Select.module.css';

export default function Select({
  label,
  name,
  options = [],
  error,
  required = false,
  placeholder = 'Select...',
  className = '',
  value,
  ...props
}) {
  const fieldClass = [styles.field, error ? styles.error : '', className].filter(Boolean).join(' ');

  return (
    <div className={fieldClass}>
      {label && (
        <label className={styles.label} htmlFor={name}>
          {label}
          {required && <span className={styles.required}>*</span>}
        </label>
      )}
      <div className={styles.selectWrapper}>
        <select
          id={name}
          name={name}
          className={styles.select}
          value={value ?? ''}
          aria-invalid={Boolean(error)}
          {...props}
        >
          <option value="" disabled={required}>
            {placeholder}
          </option>
          {options.map((option) => {
            const optValue = typeof option === 'string' ? option : option.value;
            const optLabel = typeof option === 'string' ? option : option.label;
            return (
              <option key={optValue} value={optValue}>
                {optLabel}
              </option>
            );
          })}
        </select>
        <ChevronDown size={16} className={styles.chevron} />
      </div>
      {error && <span className={styles.errorText}>{error}</span>}
    </div>
  );
}
