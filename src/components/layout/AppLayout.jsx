import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import styles from './AppLayout.module.css';

const pageMeta = {
  '/dashboard': { title: 'Dashboard', subtitle: 'Overview of your jewellery business' },
  '/accounts': { title: 'Accounts', subtitle: 'Manage suppliers, karagirs, and customers' },
  '/accounts/create': { title: 'Create Account', subtitle: 'Add a new supplier, karagir, or customer' },
  '/inventory': { title: 'Inventory', subtitle: 'Coming soon' },
  '/sales': { title: 'Sales', subtitle: 'Coming soon' },
  '/purchase': { title: 'Purchase', subtitle: 'Manage purchase bills and item entries' },
  '/purchase/create': { title: 'Create Purchase', subtitle: 'Add a new purchase bill with items' },
  '/karigar': { title: 'Karigar Management', subtitle: 'Coming soon' },
  '/customers': { title: 'Customers', subtitle: 'Coming soon' },
  '/suppliers': { title: 'Suppliers', subtitle: 'Coming soon' },
  '/reports': { title: 'Reports', subtitle: 'Coming soon' },
  '/settings': { title: 'Settings', subtitle: 'Coming soon' },
};

function resolveMeta(pathname) {
  if (pageMeta[pathname]) return pageMeta[pathname];
  if (pathname.startsWith('/accounts/') && pathname.endsWith('/edit')) {
    return { title: 'Edit Account', subtitle: 'Update account information' };
  }
  if (pathname.startsWith('/accounts/')) {
    return { title: 'Account Details', subtitle: 'View complete account information' };
  }
  if (pathname.startsWith('/purchase/') && pathname.endsWith('/edit')) {
    return { title: 'Edit Purchase', subtitle: 'Update purchase bill and items' };
  }
  if (pathname.startsWith('/purchase/')) {
    return { title: 'Purchase Details', subtitle: 'View purchase bill and item details' };
  }
  return { title: 'Dipali Jewellers', subtitle: '' };
}

export default function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const meta = resolveMeta(location.pathname);

  return (
    <div className={styles.layout}>
      <Sidebar
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onToggleCollapse={() => setCollapsed((prev) => !prev)}
        onCloseMobile={() => setMobileOpen(false)}
      />
      {mobileOpen && (
        <div
          className={styles.overlay}
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}
      <div className={`${styles.main} ${collapsed ? styles.mainCollapsed : ''}`}>
        <Header
          title={meta.title}
          subtitle={meta.subtitle}
          onMenuClick={() => setMobileOpen(true)}
        />
        <main className={styles.content}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
