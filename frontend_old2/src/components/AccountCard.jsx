export default function AccountCard({ account, onSync, onRemove, syncing }) {
  return (
    <div className="rounded-xl border border-base-border bg-base-panel p-5 flex flex-col gap-4 shadow-panel">
      <div className="flex items-center gap-3">
        <img
          src={account.avatar_url}
          alt=""
          className="h-11 w-11 rounded-full border border-base-border object-cover"
        />
        <div className="min-w-0">
          <p className="text-sm font-medium text-ink truncate">{account.display_name}</p>
          <div className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: account.platform_color }} />
            <p className="text-xs text-ink-muted">@{account.username}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 text-center">
        <div className="rounded-lg bg-base py-2">
          <p className="font-mono text-base font-semibold tabular text-ink">
            {new Intl.NumberFormat('en', { notation: 'compact' }).format(account.follower_count)}
          </p>
          <p className="text-[10px] uppercase tracking-wider text-ink-dim mt-0.5">Followers</p>
        </div>
        <div className="rounded-lg bg-base py-2">
          <p className="font-mono text-base font-semibold tabular text-ink">
            {new Intl.NumberFormat('en', { notation: 'compact' }).format(account.following_count)}
          </p>
          <p className="text-[10px] uppercase tracking-wider text-ink-dim mt-0.5">Following</p>
        </div>
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => onSync(account.id)}
          disabled={syncing}
          className="flex-1 rounded-lg border border-base-border py-1.5 text-xs font-medium text-ink-muted hover:text-signal hover:border-signal/50 transition-colors disabled:opacity-50"
        >
          {syncing ? 'Syncing…' : 'Sync now'}
        </button>
        <button
          onClick={() => onRemove(account.id)}
          className="rounded-lg border border-base-border px-3 py-1.5 text-xs font-medium text-ink-muted hover:text-negative hover:border-negative/50 transition-colors"
        >
          Remove
        </button>
      </div>

      {account.last_synced_at && (
        <p className="text-[10px] text-ink-dim -mt-2">
          Last synced {new Date(account.last_synced_at).toLocaleString()}
        </p>
      )}
    </div>
  );
}
