import { useState } from 'react';
import TopBar from '../components/TopBar.jsx';
import Panel from '../components/Panel.jsx';
import KpiCard from '../components/KpiCard.jsx';
import GrowthChart from '../components/GrowthChart.jsx';
import PlatformBreakdown from '../components/PlatformBreakdown.jsx';
import PostsTable from '../components/PostsTable.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { AnalyticsAPI, PostsAPI } from '../services/api.js';

export default function Dashboard() {
  const [range, setRange] = useState('30d');

  const { data: summary, loading: summaryLoading, error: summaryError } = useFetch(
    () => AnalyticsAPI.summary(range),
    [range]
  );
  const { data: growth, loading: growthLoading } = useFetch(() => AnalyticsAPI.growth(range), [range]);
  const { data: breakdown } = useFetch(() => AnalyticsAPI.platformBreakdown(range), [range]);
  const { data: topPosts } = useFetch(() => PostsAPI.top(6), [range]);

  const followerSpark = growth && growth.length > 0
    ? mergeFollowerSeries(growth)
    : [];

  return (
    <div className="flex-1 min-w-0">
      <TopBar
        title="Overview"
        subtitle="Cross-platform performance at a glance"
        range={range}
        onRangeChange={setRange}
      />

      <div className="p-6 space-y-6">
        {summaryError && (
          <div className="rounded-lg border border-negative/40 bg-negative/10 px-4 py-3 text-sm text-negative">
            Couldn't reach the API — is the backend running? ({summaryError})
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard
            label="Total followers"
            value={summary?.total_followers}
            sparkline={followerSpark}
            accent="var(--color-signal)"
          />
          <KpiCard
            label="Impressions"
            value={summary?.impressions}
            changePct={summary?.impressions_change_pct}
            accent="#1DA1F2"
          />
          <KpiCard
            label="Engagements"
            value={summary?.engagements}
            changePct={summary?.engagements_change_pct}
            accent="#E1306C"
          />
          <KpiCard
            label="Avg. engagement rate"
            value={summary?.avg_engagement_rate}
            suffix="%"
            accent="#3DD68C"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Panel title="Follower growth" subtitle="By tracked account">
              {!growthLoading && <GrowthChart series={growth || []} />}
            </Panel>
          </div>
          <div className="lg:col-span-1">
            <Panel title="Engagement by platform">
              <PlatformBreakdown data={breakdown || []} />
            </Panel>
          </div>
        </div>

        <Panel title="Top performing posts" subtitle="Ranked by engagement rate">
          <PostsTable posts={topPosts || []} />
        </Panel>
      </div>
    </div>
  );
}

function mergeFollowerSeries(growth) {
  const dateSet = new Set();
  growth.forEach((s) => s.series.forEach((p) => dateSet.add(p.date)));
  const dates = Array.from(dateSet).sort();
  return dates.map((date) => {
    const total = growth.reduce((sum, s) => {
      const point = s.series.find((p) => p.date === date);
      return sum + (point ? point.followers : 0);
    }, 0);
    return { date, value: total };
  });
}
