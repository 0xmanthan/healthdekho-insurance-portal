import { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { homePathFor, useAuth } from '../auth/AuthContext';
import Alert from '../components/Alert';
import ErrorAlert from '../components/ErrorAlert';
import Field from '../components/Field';
import { parseApiError } from '../utils/errors';

function validate({ email, password }) {
  const errors = {};
  if (!email.trim()) errors.email = 'Enter your email address.';
  if (!password) errors.password = 'Enter your password.';
  return errors;
}

export default function LoginPage() {
  const { user, login } = useAuth();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  if (user) {
    return <Navigate to={location.state?.from ?? homePathFor(user.role)} replace />;
  }

  const sessionExpired = location.state?.notice === 'expired';

  const update = (name) => (event) => setForm((current) => ({ ...current, [name]: event.target.value }));

  async function handleSubmit(event) {
    event.preventDefault();
    const errors = validate(form);
    setFieldErrors(errors);
    setError(null);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    try {
      await login(form.email.trim(), form.password);
    } catch (err) {
      const info = parseApiError(err);
      setError(info);
      setFieldErrors(info.fieldErrors);
      setSubmitting(false);
    }
  }

  return (
    <main className="login">
      <div className="login__panel">
        <p className="brand brand--large">HealthDekho</p>
        <h1>Sign in</h1>
        <p className="muted">Customers and HealthDekho staff sign in with their registered email.</p>

        {sessionExpired && !error && (
          <Alert tone="info">
            <p>Your session has expired. Please sign in again.</p>
          </Alert>
        )}
        <ErrorAlert error={error} knownFields={['email', 'password']} />

        <form onSubmit={handleSubmit} noValidate>
          <Field id="email" label="Email" error={fieldErrors.email}>
            <input type="email" autoComplete="username" value={form.email} onChange={update('email')} />
          </Field>
          <Field id="password" label="Password" error={fieldErrors.password}>
            <input
              type="password"
              autoComplete="current-password"
              value={form.password}
              onChange={update('password')}
            />
          </Field>
          <button type="submit" className="button button--primary button--block" disabled={submitting}>
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </div>
    </main>
  );
}
