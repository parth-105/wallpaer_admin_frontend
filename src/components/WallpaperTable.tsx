import { Wallpaper } from '../api/types';

interface Props {
  items: Wallpaper[];
  onSetRank: (wallpaper: Wallpaper, rank: number) => Promise<void>;
  onClearRank: (wallpaper: Wallpaper) => Promise<void>;
  onDelete: (wallpaper: Wallpaper) => Promise<void>;
}

export function WallpaperTable({ items, onSetRank, onClearRank, onDelete }: Props) {
  const handleSetRank = async (item: Wallpaper) => {
    const input = window.prompt(`Enter a rank (1+) for "${item.title}"`, item.rank ? String(item.rank) : '1');
    if (!input) return;
    const rank = Number.parseInt(input, 10);
    if (Number.isNaN(rank) || rank <= 0) {
      alert('Rank must be a positive number.');
      return;
    }
    try {
      await onSetRank(item, rank);
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Failed to update rank');
    }
  };

  const handleClearRank = async (item: Wallpaper) => {
    if (!window.confirm(`Remove rank/featured status for "${item.title}"?`)) {
      return;
    }
    try {
      await onClearRank(item);
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Failed to clear rank');
    }
  };

  const handleDelete = async (item: Wallpaper) => {
    if (!window.confirm(`Delete "${item.title}"? This will remove the asset from Cloudinary.`)) {
      return;
    }
    try {
      await onDelete(item);
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Failed to delete wallpaper');
    }
  };

  return (
    <div className="table-wrapper">
      <table className="data-table">
        <thead>
          <tr>
            <th>Preview</th>
            <th>Title</th>
            <th>Type</th>
            <th>Status</th>
            <th>Rank</th>
            <th>Clicks</th>
            <th>Updated</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item._id}>
              <td>
                {item.media.resourceType === 'image' ? (
                  <img src={item.media.thumbnailUrl ?? item.media.url} alt={item.title} className="thumb" />
                ) : (
                  <video src={item.media.thumbnailUrl ?? item.media.url} className="thumb" muted loop />
                )}
              </td>
              <td>
                <div className="table-title">{item.title}</div>
                {item.description && <div className="table-subtitle">{item.description}</div>}
              </td>
              <td className="tag">{item.type}</td>
              <td className={`tag ${item.status === 'published' ? 'tag-success' : 'tag-warning'}`}>{item.status}</td>
              <td>{item.rank ?? '—'}</td>
              <td>{item.metrics?.clickCount ?? 0}</td>
              <td>{new Date(item.updatedAt).toLocaleString()}</td>
              <td className="table-actions">
                <button className="button small" onClick={() => handleSetRank(item)}>
                  Set Rank
                </button>
                <button className="button small" onClick={() => handleClearRank(item)} disabled={item.rank == null}>
                  Remove Rank
                </button>
                <button className="button small danger" onClick={() => handleDelete(item)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {items.length === 0 && <p className="empty">No wallpapers yet. Upload one to get started.</p>}
    </div>
  );
}
