import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import { validateLogin } from '../utils/validation';
import styles from './Login.module.css';

export default function Login() {
  const { login, isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    username: '',
    password: '',
    rememberMe: true,
  });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [submitError, setSubmitError] = useState('');

  if (isAuthenticated) {
    return <Navigate to="/accounts" replace />;
  }

  const handleChange = (field) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
    setSubmitError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validation = validateLogin(form);
    setErrors(validation.errors);
    if (!validation.isValid) return;

    try {
      const result = await login(form);
      if (result.success) {
        navigate('/accounts', { replace: true });
      }
    } catch {
      setSubmitError('Unable to sign in. Please try again.');
    }
  };

  return (
    <div className={styles.page}>
      <section className={styles.brandPanel}>
        <div className={styles.logoRow}>
          <div className={styles.logoMark}>DJ</div>
          <div className={styles.logoText}>Dipali Jewellers</div>
        </div>
        <div className={styles.heroCopy}>
          <span className={styles.eyebrow}>Jewellery ERP</span>
          <h1 className={styles.heroTitle}>
            Manage accounts, inventory, and craftsmanship in one place.
          </h1>
          <p className={styles.heroText}>
            A premium business system built for jewellery shop owners — clean, reliable, and
            ready for daily operations.
          </p>
        </div>
      </section>

      <section className={styles.formPanel}>
        <div className={styles.formCard}>
          <div className={styles.formHeader}>
            <h2 className={styles.formTitle}>Welcome back</h2>
            <p className={styles.formSubtitle}>Sign in to continue to Dipali Jewellers ERP</p>
          </div>

          <form className={styles.form} onSubmit={handleSubmit} noValidate>
            <Input
              label="Email / Username"
              name="username"
              value={form.username}
              onChange={handleChange('username')}
              placeholder="admin@dipalijewellers.com"
              required
              error={errors.username}
              autoComplete="username"
            />
            <Input
              label="Password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              value={form.password}
              onChange={handleChange('password')}
              placeholder="Enter your password"
              required
              error={errors.password}
              autoComplete="current-password"
              iconRight={
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  style={{ pointerEvents: 'auto', background: 'none', border: 'none', display: 'flex', color: 'inherit', cursor: 'pointer' }}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              }
            />

            <div className={styles.row}>
              <label className={styles.remember}>
                <input
                  type="checkbox"
                  checked={form.rememberMe}
                  onChange={handleChange('rememberMe')}
                />
                Remember Me
              </label>
              <Link to="#" className={styles.forgot} onClick={(e) => e.preventDefault()}>
                Forgot Password?
              </Link>
            </div>

            {submitError && (
              <p style={{ color: 'var(--color-danger)', fontSize: '0.75rem' }}>{submitError}</p>
            )}

            <Button type="submit" fullWidth size="lg" disabled={isLoading}>
              {isLoading ? 'Signing in...' : 'Login'}
            </Button>
          </form>

          <p className={styles.hint}>Demo: use any username and password (min 4 characters)</p>
        </div>
      </section>
    </div>
  );
}
