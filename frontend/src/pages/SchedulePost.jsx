import { useState } from 'react';
import TopBar from '../components/TopBar.jsx';
import Panel from '../components/Panel.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { AccountsAPI, ScheduledPostsAPI } from '../services/api.js';

const STATUS_STYLES = {
  scheduled: 'bg-signal/10 text-signal',
  posted: 'bg-positive/10 text-positive',
  failed: 'bg-negative/10 text-negative',
  canceled: 'bg-base-hover text-ink-dim',
};

function formatDateTime(iso) {
  return new Date(iso).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export default function SchedulePost() {
  const { data: accounts } = useFetch(() => AccountsAPI.list(), []);
  const { data: scheduledPosts, loading, error, refetch } = useFetch(
    () => ScheduledPostsAPI.list(),
    []
  );

  const [accountId, setAccountId] = useState('');
  const [content, setContent] = useState('');
  const [scheduledFor, setScheduledFor] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!accountId) return setFormError('Choose an account to post from');
    if (!content.trim()) return setFormError('Write something to post');
    if (!scheduledFor) return setFormError('Pick a date and time');

    setSubmitting(true);
    try {
      await ScheduledPostsAPI.create({
        account_id: Number(accountId),
        content: content.trim(),
        scheduled_for: new Date(scheduledFor).toISOString(),
      });
      setContent('');
      setScheduledFor('');
      refetch();
    } catch (err) {
      setFormError(err.response?.data?.error || 'Could not schedule this post');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async (id) => {
    await ScheduledPostsAPI.cancel(id);
    refetch();
  };

  const minDateTime = new Date(Date.now() + 5 * 60000).toISOString().slice(0, 16);

  return (
    <div className="flex-1 min-w-0">
      <TopBar title="Schedule Post" subtitle="Queue up content to publish across your channels" />

      <div className="p-6 grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-6 items-start">
        <Panel title="New post">
          <form onSubmit={handleSubmit} className="space-y-4">
            {formError && (
              <div className="rounded-lg bg-negative/10 border border-negative/30 text-negative text-xs px-3 py-2">
                {formError}
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-ink-muted mb-1.5">Account</label>
              <select
                value={accountId}
                onChange={(e) => setAccountId(e.target.value)}
                className="w-full rounded-lg border border-base-border bg-base px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-signal/40"
              >
                <option value="">Select an account…</option>
                {(accounts || []).map((a) => (
                  <option key={a.id} value={a.id}>
                    @{a.username} ({a.platform})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-ink-muted mb-1.5">Content</label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={4}
                maxLength={500}
                placeholder="What do you want to share?"
                className="w-full rounded-lg border border-base-border bg-base px-3 py-2 text-sm text-ink placeholder:text-ink-dim focus:outline-none focus:ring-2 focus:ring-signal/40 resize-none"
              />
              <p className="text-xs text-ink-dim mt-1 text-right">{content.length}/500</p>
            </div>

            <div>
              <label className="block text-xs font-medium text-ink-muted mb-1.5">Date &amp; time</label>
              <input
                type="datetime-local"
                min={minDateTime}
                value={scheduledFor}
                onChange={(e) => setScheduledFor(e.target.value)}
                className="w-full rounded-lg border border-base-border bg-base px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-signal/40"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-signal text-base font-medium text-sm py-2.5 hover:opacity-90 transition-opacity disabled:opacity-60"
            >
              {submitting ? 'Scheduling…' : 'Schedule post'}
            </button>
          </form>
        </Panel>

        <Panel title="Upcoming & past posts" subtitle="Posts you've scheduled from this account">
          {error && (
            <div className="rounded-lg border border-negative/40 bg-negative/10 px-4 py-3 text-sm text-negative mb-4">
              Couldn't load scheduled posts ({error})
            </div>
          )}

          {!loading && scheduledPosts?.length === 0 && (
            <div className="text-center py-12 border border-dashed border-base-border rounded-xl">
              <p className="text-ink-muted text-sm">No posts scheduled yet.</p>
            </div>
          )}

          <div className="space-y-2">
            {(scheduledPosts || []).map((post) => (
              <div
                key={post.id}
                className="flex items-start gap-3 rounded-lg border border-base-border px-4 py-3"
              >
                <span
                  className="mt-1 h-2 w-2 rounded-full shrink-0"
                  style={{ backgroundColor: post.platform_color }}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="text-sm font-medium text-ink">@{post.username}</span>
                    <span
                      className={`text-[11px] font-medium px-2 py-0.5 rounded-full capitalize ${
                        STATUS_STYLES[post.status] || 'bg-base-hover text-ink-dim'
                      }`}
                    >
                      {post.status}
                    </span>
                    <span className="text-xs text-ink-dim font-mono ml-auto">
                      {formatDateTime(post.scheduled_for)}
                    </span>
                  </div>
                  <p className="text-sm text-ink-muted break-words">{post.content}</p>
                </div>
                {post.status === 'scheduled' && (
                  <button
                    onClick={() => handleCancel(post.id)}
                    className="text-xs text-ink-dim hover:text-negative transition-colors shrink-0"
                  >
                    Cancel
                  </button>
                )}
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}
