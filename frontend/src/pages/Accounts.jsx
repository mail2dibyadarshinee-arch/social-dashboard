import { useState } from 'react';
import TopBar from '../components/TopBar.jsx';
import AccountCard from '../components/AccountCard.jsx';
import AddAccountModal from '../components/AddAccountModal.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { AccountsAPI } from '../services/api.js';

export default function Accounts() {
  const { data: accounts, loading, error, refetch } = useFetch(() => AccountsAPI.list(), []);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [syncingId, setSyncingId] = useState(null);

  const handleAdd = async (payload) => {
    setSubmitting(true);
    setSubmitError(null);
    try {
      await AccountsAPI.create(payload);
      setModalOpen(false);
      refetch();
    } catch (err) {
      setSubmitError(err?.response?.data?.error || 'Could not add this account');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSync = async (id) => {
    setSyncingId(id);
    try {
      await AccountsAPI.sync(id);
      refetch();
    } finally {
      setSyncingId(null);
    }
  };

  const handleRemove = async (id) => {
    if (!confirm('Stop tracking this account?')) return;
    await AccountsAPI.remove(id);
    refetch();
  };

  return (
    <div className="flex-1 min-w-0">
      <TopBar
        title="Accounts"
        subtitle="Manage the profiles you're tracking"
        actions={
          <button
            onClick={() => setModalOpen(true)}
            className="rounded-lg bg-signal px-4 py-2 text-sm font-medium text-base hover:opacity-90 transition-opacity"
          >
            + Add account
          </button>
        }
      />

      <div className="p-6">
        {error && (
          <div className="rounded-lg border border-negative/40 bg-negative/10 px-4 py-3 text-sm text-negative mb-4">
            Couldn't reach the API — is the backend running? ({error})
          </div>
        )}

        {!loading && accounts?.length === 0 && (
          <div className="text-center py-16 border border-dashed border-base-border rounded-xl">
            <p className="text-ink-muted text-sm">No accounts tracked yet.</p>
            <button
              onClick={() => setModalOpen(true)}
              className="mt-3 text-signal text-sm font-medium hover:underline"
            >
              Add your first account
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {(accounts || []).map((account) => (
            <AccountCard
              key={account.id}
              account={account}
              onSync={handleSync}
              onRemove={handleRemove}
              syncing={syncingId === account.id}
            />
          ))}
        </div>
      </div>

      <AddAccountModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleAdd}
        submitting={submitting}
        error={submitError}
      />
    </div>
  );
}
