import { useQuery } from '@tanstack/react-query';
import { fetchSystemStats } from '../api/wallpapers';

export function SystemStatsView() {
  const { data: stats, isLoading, isError, refetch } = useQuery({
    queryKey: ['systemStats'],
    queryFn: fetchSystemStats,
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  if (isLoading) {
    return <div className="status-message">Loading system statistics…</div>;
  }

  if (isError || !stats) {
    return (
      <div className="status-error">
        Failed to load system statistics.
        <button className="button ghost" onClick={() => refetch()} style={{ marginLeft: 16 }}>
          Retry
        </button>
      </div>
    );
  }

  const { cacheStats, storage, counts } = stats;
  const totalRequests = cacheStats.hits + cacheStats.misses;
  const hitRate = totalRequests > 0 ? ((cacheStats.hits / totalRequests) * 100).toFixed(1) : '0.0';

  return (
    <div className="stats-dashboard">
      <div className="stats-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h2>System Health & Storage Overview</h2>
        <button className="button ghost" onClick={() => refetch()}>
          Refresh Stats
        </button>
      </div>

      <div className="stats-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 20, marginBottom: 32 }}>
        {/* Storage Provider Card */}
        <div className="stat-card" style={{ padding: 20, background: '#1e1e24', borderRadius: 12, border: '1px solid #333' }}>
          <div style={{ fontSize: 13, color: '#aaa', textTransform: 'uppercase', marginBottom: 8 }}>Primary Storage</div>
          <div style={{ fontSize: 24, fontWeight: 'bold', color: storage.r2Configured ? '#4ade80' : '#60a5fa' }}>
            {storage.provider}
          </div>
          <div style={{ fontSize: 13, color: '#888', marginTop: 8 }}>
            {storage.r2Configured ? '✔ S3/R2 Bucket Active (Zero Egress Costs)' : 'ℹ CDN Provider Active'}
          </div>
        </div>

        {/* Cache Health Card */}
        <div className="stat-card" style={{ padding: 20, background: '#1e1e24', borderRadius: 12, border: '1px solid #333' }}>
          <div style={{ fontSize: 13, color: '#aaa', textTransform: 'uppercase', marginBottom: 8 }}>API Search Cache (TTL)</div>
          <div style={{ fontSize: 24, fontWeight: 'bold', color: '#facc15' }}>
            {cacheStats.keys} <span style={{ fontSize: 14, fontWeight: 'normal', color: '#aaa' }}>cached queries</span>
          </div>
          <div style={{ fontSize: 13, color: '#888', marginTop: 8 }}>
            Hit Rate: <strong style={{ color: '#fff' }}>{hitRate}%</strong> ({cacheStats.hits} hits / {cacheStats.misses} misses)
          </div>
        </div>

        {/* Total Catalog Card */}
        <div className="stat-card" style={{ padding: 20, background: '#1e1e24', borderRadius: 12, border: '1px solid #333' }}>
          <div style={{ fontSize: 13, color: '#aaa', textTransform: 'uppercase', marginBottom: 8 }}>Catalog Size</div>
          <div style={{ fontSize: 24, fontWeight: 'bold', color: '#fff' }}>
            {counts.total} <span style={{ fontSize: 14, fontWeight: 'normal', color: '#aaa' }}>wallpapers</span>
          </div>
          <div style={{ fontSize: 13, color: '#888', marginTop: 8 }}>
            {counts.static} Static Images • {counts.live} Live Videos
          </div>
        </div>
      </div>

      <h3>Catalog by Source</h3>
      <div className="stats-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginTop: 12 }}>
        <div style={{ padding: 16, background: '#141418', borderRadius: 8, border: '1px solid #2a2a30' }}>
          <div style={{ color: '#aaa', fontSize: 12 }}>Pexels</div>
          <div style={{ fontSize: 20, fontWeight: 'bold', marginTop: 4 }}>{counts.bySource.pexels || 0}</div>
        </div>
        <div style={{ padding: 16, background: '#141418', borderRadius: 8, border: '1px solid #2a2a30' }}>
          <div style={{ color: '#aaa', fontSize: 12 }}>Pixabay</div>
          <div style={{ fontSize: 20, fontWeight: 'bold', marginTop: 4 }}>{counts.bySource.pixabay || 0}</div>
        </div>
        <div style={{ padding: 16, background: '#141418', borderRadius: 8, border: '1px solid #2a2a30' }}>
          <div style={{ color: '#aaa', fontSize: 12 }}>Wallhaven</div>
          <div style={{ fontSize: 20, fontWeight: 'bold', marginTop: 4 }}>{counts.bySource.wallhaven || 0}</div>
        </div>
      </div>
    </div>
  );
}
