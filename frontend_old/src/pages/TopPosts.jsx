import { useState } from 'react';
import TopBar from '../components/TopBar.jsx';
import Panel from '../components/Panel.jsx';
import PostsTable from '../components/PostsTable.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { PostsAPI } from '../services/api.js';

export default function TopPosts() {
  const [limit, setLimit] = useState(25);
  const { data: posts, loading, error, refetch } = useFetch(() => PostsAPI.top(limit), [limit]);

  return (
    <div className="flex-1 min-w-0">
      <TopBar
        title="Top Posts"
        subtitle="Best performing content across every tracked account"
      />

      <div className="p-6 space-y-4">
        {error && (
          <div className="rounded-lg border border-negative/40 bg-negative/10 px-4 py-3 text-sm text-negative">
            Couldn't reach the API — is the backend running? ({error})
          </div>
        )}

        <Panel
          title={`Ranked by engagement rate`}
          subtitle={loading ? 'Loading…' : `${posts?.length || 0} posts`}
          actions={
            <div className="flex gap-1.5">
              {[10, 25, 50].map((n) => (
                <button
                  key={n}
                  onClick={() => setLimit(n)}
                  className={`px-2.5 py-1 rounded-md text-xs font-mono transition-colors ${
                    limit === n ? 'bg-signal text-base' : 'text-ink-muted hover:text-ink border border-base-border'
                  }`}
                >
                  {n}
                </button>
              ))}
              <button
                onClick={refetch}
                className="px-2.5 py-1 rounded-md text-xs text-ink-muted hover:text-ink border border-base-border"
              >
                Refresh
              </button>
            </div>
          }
        >
          <PostsTable posts={posts || []} />
        </Panel>
      </div>
    </div>
  );
}
