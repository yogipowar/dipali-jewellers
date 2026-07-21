import { Menu, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import styles from './Header.module.css';

export default function Header({ title, subtitle, onMenuClick }) {
  const { user, logout } = useAuth();
  const initials = user?.name
    ?.split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className={styles.header}>
      <div className={styles.left}>
        <button
          type="button"
          className={styles.menuBtn}
          onClick={onMenuClick}
          aria-label="Open menu"
        >
          <Menu size={20} />
        </button>
        <div className={styles.titleBlock}>
          {title && <h1 className={styles.pageTitle}>{title}</h1>}
          {subtitle && <p className={styles.pageSubtitle}>{subtitle}</p>}
        </div>
      </div>

      <div className={styles.right}>
        <div className={styles.user}>
          <div className={styles.avatar}>{initials || 'DJ'}</div>
          <div className={styles.userMeta}>
            <span className={styles.userName}>{user?.name || 'User'}</span>
            <span className={styles.userRole}>{user?.role || 'Staff'}</span>
          </div>
        </div>
        <button type="button" className={styles.logoutBtn} onClick={logout} aria-label="Logout">
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
}
