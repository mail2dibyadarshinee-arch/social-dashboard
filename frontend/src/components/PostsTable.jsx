import { format, parseISO } from 'date-fns';

function truncate(text, n = 70) {
  if (!text) return '—';
  return text.length > n ? `${text.slice(0, n)}…` : text;
}

export default function PostsTable({ posts = [] }) {
  if (posts.length === 0) {
    return (
      <div className="py-10 text-center text-sm text-ink-dim border border-dashed border-base-border rounded-lg">
        No posts synced yet
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-ink-dim text-xs uppercase tracking-wider border-b border-base-border">
            <th className="py-2.5 pr-4 font-medium">Account</th>
            <th className="py-2.5 pr-4 font-medium">Post</th>
            <th className="py-2.5 pr-4 font-medium">Posted</th>
            <th className="py-2.5 pr-4 font-medium text-right">Likes</th>
            <th className="py-2.5 pr-4 font-medium text-right">Comments</th>
            <th className="py-2.5 pr-4 font-medium text-right">Engagement</th>
          </tr>
        </thead>
        <tbody>
          {posts.map((post) => (
            <tr key={post.id} className="border-b border-base-border/60 hover:bg-base-hover/50 transition-colors">
              <td className="py-3 pr-4">
                <div className="flex items-center gap-2">
                  <span
                    className="h-1.5 w-1.5 rounded-full shrink-0"
                    style={{ backgroundColor: post.platform_color }}
                  />
                  <span className="text-ink-muted">@{post.username}</span>
                </div>
              </td>
              <td className="py-3 pr-4 text-ink max-w-xs">{truncate(post.content)}</td>
              <td className="py-3 pr-4 text-ink-muted font-mono text-xs whitespace-nowrap">
                {post.posted_at ? format(parseISO(post.posted_at), 'MMM d, yyyy') : '—'}
              </td>
              <td className="py-3 pr-4 text-right font-mono tabular">{post.likes?.toLocaleString()}</td>
              <td className="py-3 pr-4 text-right font-mono tabular">{post.comments?.toLocaleString()}</td>
              <td className="py-3 pr-4 text-right font-mono tabular text-signal">
                {Number(post.engagement_rate).toFixed(2)}%
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
