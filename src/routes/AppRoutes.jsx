import { Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout';
import ProtectedRoute from './ProtectedRoute';
import Login from '../pages/Login';
import Dashboard from '../pages/Dashboard';
import Accounts from '../pages/Accounts';
import CreateAccount from '../pages/CreateAccount';
import EditAccount from '../pages/EditAccount';
import AccountDetails from '../pages/AccountDetails';
import Purchases from '../pages/Purchases';
import CreatePurchase from '../pages/CreatePurchase';
import EditPurchase from '../pages/EditPurchase';
import PurchaseDetails from '../pages/PurchaseDetails';
import PlaceholderPage from '../pages/PlaceholderPage';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Navigate to="/accounts" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/accounts" element={<Accounts />} />
          <Route path="/accounts/create" element={<CreateAccount />} />
          <Route path="/accounts/:id" element={<AccountDetails />} />
          <Route path="/accounts/:id/edit" element={<EditAccount />} />
          <Route path="/inventory" element={<PlaceholderPage title="Inventory" />} />
          <Route path="/sales" element={<PlaceholderPage title="Sales" />} />
          <Route path="/purchase" element={<Purchases />} />
          <Route path="/purchase/create" element={<CreatePurchase />} />
          <Route path="/purchase/:id" element={<PurchaseDetails />} />
          <Route path="/purchase/:id/edit" element={<EditPurchase />} />
          <Route path="/karigar" element={<PlaceholderPage title="Karigar Management" />} />
          <Route path="/customers" element={<PlaceholderPage title="Customers" />} />
          <Route path="/suppliers" element={<PlaceholderPage title="Suppliers" />} />
          <Route path="/reports" element={<PlaceholderPage title="Reports" />} />
          <Route path="/settings" element={<PlaceholderPage title="Settings" />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/accounts" replace />} />
    </Routes>
  );
}
