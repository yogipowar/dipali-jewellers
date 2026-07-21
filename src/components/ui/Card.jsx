import styles from './Card.module.css';

export default function Card({
  children,
  title,
  subtitle,
  actions,
  padding = 'md',
  className = '',
  headerClassName = '',
}) {
  return (
    <div className={`${styles.card} ${styles[`padding-${padding}`]} ${className}`.trim()}>
      {(title || actions) && (
        <div className={`${styles.header} ${headerClassName}`.trim()}>
          <div>
            {title && <h3 className={styles.title}>{title}</h3>}
            {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
          </div>
          {actions && <div>{actions}</div>}
        </div>
      )}
      {children}
    </div>
  );
}
