import { useState } from 'react';

export default function AddAccountModal({ open, onClose, onSubmit, submitting, error }) {
  const [platform, setPlatform] = useState('twitter');
  const [username, setUsername] = useState('');

  if (!open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!username.trim()) return;
    onSubmit({ platform, username: username.trim().replace(/^@/, '') });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
      <div className="w-full max-w-sm rounded-xl border border-base-border bg-base-panel p-6 shadow-panel">
        <h2 className="font-display text-lg font-semibold text-ink">Track a new account</h2>
        <p className="text-xs text-ink-muted mt-1 mb-5">
          Pulls live data if API credentials are configured, otherwise generates sample data automatically.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs uppercase tracking-wider text-ink-dim mb-2">Platform</label>
            <div className="flex gap-2">
              {['twitter', 'instagram'].map((p) => (
                <button
                  type="button"
                  key={p}
                  onClick={() => setPlatform(p)}
                  className={`flex-1 rounded-lg border px-3 py-2 text-sm capitalize transition-colors ${
                    platform === p
                      ? 'border-signal text-signal bg-signal/10'
                      : 'border-base-border text-ink-muted hover:text-ink'
                  }`}
                >
                  {p === 'twitter' ? 'Twitter / X' : 'Instagram'}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-ink-dim mb-2">Username</label>
            <input
              autoFocus
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. acme_hq"
              className="w-full rounded-lg border border-base-border bg-base px-3 py-2 text-sm text-ink placeholder:text-ink-dim focus:border-signal outline-none"
            />
          </div>

          {error && <p className="text-xs text-negative">{error}</p>}

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-lg border border-base-border py-2 text-sm text-ink-muted hover:text-ink"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 rounded-lg bg-signal py-2 text-sm font-medium text-base disabled:opacity-60"
            >
              {submitting ? 'Adding…' : 'Add account'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
