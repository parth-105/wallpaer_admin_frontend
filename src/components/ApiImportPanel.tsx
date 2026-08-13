import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { triggerAutoImport } from '../api/wallpapers';

export function ApiImportPanel() {
  const queryClient = useQueryClient();
  const [pexelsPhotos, setPexelsPhotos] = useState(10);
  const [pexelsVideos, setPexelsVideos] = useState(5);
  const [pixabayPhotos, setPixabayPhotos] = useState(10);
  const [pixabayVideos, setPixabayVideos] = useState(5);
  const [wallhavenPhotos, setWallhavenPhotos] = useState(10);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const importMutation = useMutation({
    mutationFn: () =>
      triggerAutoImport({
        pexelsPhotos,
        pexelsVideos,
        pixabayPhotos,
        pixabayVideos,
        wallhavenPhotos,
      }),
    onSuccess: (data) => {
      setStatusMsg(data?.message || 'Successfully imported wallpapers from APIs.');
      queryClient.invalidateQueries({ queryKey: ['wallpapers'] });
      queryClient.invalidateQueries({ queryKey: ['systemStats'] });
    },
    onError: (err: any) => {
      setStatusMsg(`Error: ${err.message || 'Auto-import failed'}`);
    },
  });

  return (
    <div className="api-import-panel" style={{ padding: 24, background: '#18181d', borderRadius: 12, border: '1px solid #2d2d34' }}>
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ marginBottom: 8 }}>3rd-Party API Aggregator & Auto-Import</h2>
        <p style={{ color: '#aaa', fontSize: 14 }}>
          Manually trigger the background ingestion job that normally runs daily at 3:00 AM UTC. New wallpapers are deduplicated and saved to MongoDB.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 20, marginBottom: 24 }}>
        <div style={{ background: '#22222a', padding: 16, borderRadius: 8 }}>
          <h4 style={{ marginBottom: 12, color: '#60a5fa' }}>Pexels Config</h4>
          <label style={{ display: 'block', fontSize: 13, marginBottom: 8 }}>
            Photos to import:
            <input
              type="number"
              min={0}
              max={50}
              value={pexelsPhotos}
              onChange={(e) => setPexelsPhotos(Number(e.target.value))}
              style={{ width: '100%', marginTop: 4, padding: 6, borderRadius: 4, background: '#111', color: '#fff', border: '1px solid #444' }}
            />
          </label>
          <label style={{ display: 'block', fontSize: 13 }}>
            Videos to import:
            <input
              type="number"
              min={0}
              max={20}
              value={pexelsVideos}
              onChange={(e) => setPexelsVideos(Number(e.target.value))}
              style={{ width: '100%', marginTop: 4, padding: 6, borderRadius: 4, background: '#111', color: '#fff', border: '1px solid #444' }}
            />
          </label>
        </div>

        <div style={{ background: '#22222a', padding: 16, borderRadius: 8 }}>
          <h4 style={{ marginBottom: 12, color: '#4ade80' }}>Pixabay Config</h4>
          <label style={{ display: 'block', fontSize: 13, marginBottom: 8 }}>
            Photos to import:
            <input
              type="number"
              min={0}
              max={50}
              value={pixabayPhotos}
              onChange={(e) => setPixabayPhotos(Number(e.target.value))}
              style={{ width: '100%', marginTop: 4, padding: 6, borderRadius: 4, background: '#111', color: '#fff', border: '1px solid #444' }}
            />
          </label>
          <label style={{ display: 'block', fontSize: 13 }}>
            Videos to import:
            <input
              type="number"
              min={0}
              max={20}
              value={pixabayVideos}
              onChange={(e) => setPixabayVideos(Number(e.target.value))}
              style={{ width: '100%', marginTop: 4, padding: 6, borderRadius: 4, background: '#111', color: '#fff', border: '1px solid #444' }}
            />
          </label>
        </div>

        <div style={{ background: '#22222a', padding: 16, borderRadius: 8 }}>
          <h4 style={{ marginBottom: 12, color: '#f43f5e' }}>Wallhaven Config</h4>
          <label style={{ display: 'block', fontSize: 13, marginBottom: 8 }}>
            Photos to import:
            <input
              type="number"
              min={0}
              max={50}
              value={wallhavenPhotos}
              onChange={(e) => setWallhavenPhotos(Number(e.target.value))}
              style={{ width: '100%', marginTop: 4, padding: 6, borderRadius: 4, background: '#111', color: '#fff', border: '1px solid #444' }}
            />
          </label>
          <div style={{ fontSize: 12, color: '#888', marginTop: 12 }}>
            ℹ Wallhaven only supports static wallpapers (no live videos).
          </div>
        </div>
      </div>

      {statusMsg && (
        <div
          style={{
            padding: 12,
            borderRadius: 8,
            marginBottom: 20,
            background: statusMsg.startsWith('Error') ? '#451a1a' : '#183822',
            border: `1px solid ${statusMsg.startsWith('Error') ? '#ef4444' : '#22c55e'}`,
            color: '#fff',
            fontSize: 14,
          }}
        >
          {statusMsg}
        </div>
      )}

      <button
        className="button"
        onClick={() => {
          setStatusMsg(null);
          importMutation.mutate();
        }}
        disabled={importMutation.isPending}
        style={{ padding: '10px 24px', fontSize: 15, cursor: 'pointer' }}
      >
        {importMutation.isPending ? 'Ingesting from APIs...' : 'Trigger Batch Import Now'}
      </button>
    </div>
  );
}
