import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-base px-4">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-2 justify-center mb-8">
          <span className="w-8 h-8 rounded-lg bg-signal flex items-center justify-center">
            <span className="w-2.5 h-2.5 rounded-full bg-base" />
          </span>
          <span className="font-display text-lg font-semibold text-ink">Signal</span>
        </div>

        <div className="bg-base-panel border border-base-border rounded-2xl p-7 shadow-panel">
          <h1 className="font-display text-lg font-semibold text-ink mb-1">Welcome back</h1>
          <p className="text-sm text-ink-muted mb-6">Log in to view your dashboard.</p>

          {error && (
            <div className="mb-4 rounded-lg bg-negative/10 border border-negative/30 text-negative text-sm px-3 py-2">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-ink-muted mb-1.5">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-lg border border-base-border bg-base px-3 py-2 text-sm text-ink placeholder:text-ink-dim focus:outline-none focus:ring-2 focus:ring-signal/40"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-ink-muted mb-1.5">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-lg border border-base-border bg-base px-3 py-2 text-sm text-ink placeholder:text-ink-dim focus:outline-none focus:ring-2 focus:ring-signal/40"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-signal text-base font-medium text-sm py-2.5 hover:opacity-90 transition-opacity disabled:opacity-60"
            >
              {submitting ? 'Logging in…' : 'Log in'}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-ink-muted mt-5">
          Don&apos;t have an account?{' '}
          <Link to="/signup" className="text-signal font-medium hover:underline">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
