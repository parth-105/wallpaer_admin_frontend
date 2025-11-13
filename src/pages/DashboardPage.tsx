import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  clearWallpaperRank,
  deleteWallpaper,
  fetchWallpapers,
  updateWallpaper,
  uploadWallpaper,
} from '../api/wallpapers';
import { Wallpaper } from '../api/types';
import { useAuth } from '../hooks/useAuth';
import { UploadDialog } from '../components/UploadDialog';
import { WallpaperTable } from '../components/WallpaperTable';

export function DashboardPage() {
  const queryClient = useQueryClient();
  const { admin, logout } = useAuth();
  const navigate = useNavigate();
  const [typeFilter, setTypeFilter] = useState<'all' | 'static' | 'live'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [isUploadOpen, setUploadOpen] = useState(false);

  const wallpapersQuery = useQuery({
    queryKey: ['wallpapers', { type: typeFilter, status: statusFilter }],
    queryFn: () => fetchWallpapers({ type: typeFilter, status: statusFilter }),
  });

  const uploadMutation = useMutation({
    mutationFn: ({ formData, onProgress }: { formData: FormData; onProgress?: (progress: number) => void }) =>
      uploadWallpaper(formData, onProgress),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wallpapers'] });
    },
  });

  const updateRankMutation = useMutation({
    mutationFn: ({ wallpaper, rank }: { wallpaper: Wallpaper; rank: number }) =>
      updateWallpaper(wallpaper._id, { rank }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wallpapers'] });
    },
  });

  const clearRankMutation = useMutation({
    mutationFn: (wallpaper: Wallpaper) => clearWallpaperRank(wallpaper._id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wallpapers'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (wallpaper: Wallpaper) => deleteWallpaper(wallpaper._id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wallpapers'] });
    },
  });

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const wallpapers = wallpapersQuery.data?.items ?? [];

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div>
          <h1>Wallpaper Admin</h1>
          <p className="dashboard-subtitle">Manage curated wallpapers for the mobile app.</p>
        </div>
        <div className="dashboard-actions">
          <span className="dashboard-user">{admin?.email}</span>
          <button className="button" onClick={() => setUploadOpen(true)}>
            Upload Wallpaper
          </button>
          <button className="button ghost" onClick={handleLogout}>
            Log Out
          </button>
        </div>
      </header>

      <section className="filters">
        <label>
          Type
          <select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value as 'all' | 'static' | 'live')}>
            <option value="all">All</option>
            <option value="static">Static</option>
            <option value="live">Live</option>
          </select>
        </label>
        <label>
          Status
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value as 'all' | 'published' | 'draft')}
          >
            <option value="all">All</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
        </label>
        <button className="button ghost" onClick={() => wallpapersQuery.refetch()} disabled={wallpapersQuery.isFetching}>
          Refresh
        </button>
      </section>

      {wallpapersQuery.isLoading ? (
        <div className="status-message">Loading wallpapers…</div>
      ) : wallpapersQuery.isError ? (
        <div className="status-error">Unable to load wallpapers. Please try again.</div>
      ) : (
        <WallpaperTable
          items={wallpapers}
          onSetRank={(wallpaper, rank) =>
            updateRankMutation.mutateAsync({ wallpaper, rank }).then(() => undefined)
          }
          onClearRank={(wallpaper) => clearRankMutation.mutateAsync(wallpaper).then(() => undefined)}
          onDelete={(wallpaper) => deleteMutation.mutateAsync(wallpaper).then(() => undefined)}
        />
      )}

      <UploadDialog
        open={isUploadOpen}
        onClose={() => setUploadOpen(false)}
        onUpload={(formData, onProgress) =>
          uploadMutation.mutateAsync({ formData, onProgress }).then(() => undefined)
        }
      />
    </div>
  );
}
