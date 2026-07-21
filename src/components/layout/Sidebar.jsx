import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Wallet,
  Package,
  ShoppingCart,
  ShoppingBag,
  Hammer,
  Users,
  Truck,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import styles from './Sidebar.module.css';

const navItems = [
  { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { label: 'Accounts', path: '/accounts', icon: Wallet },
  { label: 'Inventory', path: '/inventory', icon: Package },
  { label: 'Sales', path: '/sales', icon: ShoppingCart },
  { label: 'Purchase', path: '/purchase', icon: ShoppingBag },
  { label: 'Karigar Management', path: '/karigar', icon: Hammer },
  { label: 'Customers', path: '/customers', icon: Users },
  { label: 'Suppliers', path: '/suppliers', icon: Truck },
  { label: 'Reports', path: '/reports', icon: BarChart3 },
  { label: 'Settings', path: '/settings', icon: Settings },
];

export default function Sidebar({ collapsed, mobileOpen, onToggleCollapse, onCloseMobile }) {
  return (
    <aside
      className={`${styles.sidebar} ${collapsed ? styles.collapsed : ''} ${
        mobileOpen ? styles.mobileOpen : ''
      }`}
    >
      <div className={styles.brand}>
        <div className={styles.logoMark}>DJ</div>
        <div className={styles.brandText}>
          <div className={styles.brandName}>Dipali Jewellers</div>
          <div className={styles.brandSub}>ERP System</div>
        </div>
      </div>

      <nav className={styles.nav} aria-label="Main navigation">
        {navItems.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              `${styles.navItem} ${isActive ? styles.navItemActive : ''}`
            }
            onClick={onCloseMobile}
            title={collapsed ? label : undefined}
          >
            <Icon size={18} strokeWidth={1.75} />
            <span className={styles.navLabel}>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className={styles.footer}>
        <button
          type="button"
          className={styles.collapseBtn}
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          {!collapsed && <span>Collapse</span>}
        </button>
      </div>
    </aside>
  );
}
