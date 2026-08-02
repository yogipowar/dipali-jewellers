import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { AccountsProvider } from './context/AccountsContext';
import { PurchaseProvider } from './context/PurchaseContext';
import './styles/global.css';

// Restore path after GitHub Pages 404.html redirect
const redirect = sessionStorage.getItem('gh-pages-redirect');
if (redirect) {
  sessionStorage.removeItem('gh-pages-redirect');
  const base = '/dipali-jewellers';
  if (redirect.startsWith(base)) {
    window.history.replaceState(null, '', redirect);
  }
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter basename="/dipali-jewellers">
      <AuthProvider>
        <AccountsProvider>
          <PurchaseProvider>
            <App />
          </PurchaseProvider>
        </AccountsProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);
