import { FormEvent, useRef, useState } from 'react';

interface UploadDialogProps {
  open: boolean;
  onClose: () => void;
  onUpload: (formData: FormData, onProgress?: (progress: number) => void) => Promise<void>;
}

export function UploadDialog({ open, onClose, onUpload }: UploadDialogProps) {
  const [type, setType] = useState<'static' | 'live'>('static');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<'published' | 'draft'>('published');
  const [rank, setRank] = useState('');
  const [tags, setTags] = useState('');
  const [categories, setCategories] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!open) {
    return null;
  }

  const reset = () => {
    setTitle('');
    setDescription('');
    setStatus('published');
    setRank('');
    setTags('');
    setCategories('');
    setType('static');
    setError(null);
    setUploadProgress(null);
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!fileInputRef.current || !fileInputRef.current.files || fileInputRef.current.files.length === 0) {
      setError('Please choose a media file.');
      return;
    }

    const file = fileInputRef.current.files[0];
    const formData = new FormData();
    formData.append('title', title);
    formData.append('type', type);
    formData.append('status', status);
    formData.append('media', file);

    if (description) formData.append('description', description);
    if (rank) formData.append('rank', rank);
    if (tags) formData.append('tags', tags);
    if (categories) formData.append('categories', categories);

    setIsSubmitting(true);
    setError(null);
    setUploadProgress(0);

    try {
      await onUpload(formData, (progress) => {
        setUploadProgress(progress);
      });
      handleClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
      setUploadProgress(null);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-card">
        <header className="modal-header">
          <h2>Upload Wallpaper</h2>
          <button type="button" className="icon-button" aria-label="Close upload dialog" onClick={handleClose}>
            ×
          </button>
        </header>
        <div className="modal-content">
          <form id="upload-form" className="modal-form" onSubmit={handleSubmit}>
            <label className="form-field">
              <span>Title *</span>
              <input value={title} onChange={(event) => setTitle(event.target.value)} required />
            </label>
            <label className="form-field">
              <span>Description</span>
              <textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={3} />
            </label>
            <div className="form-grid">
              <label className="form-field">
                <span>Type *</span>
                <select
                  value={type}
                  onChange={(event) => {
                    setType(event.target.value as 'static' | 'live');
                    setSelectedFile(null);
                    if (fileInputRef.current) {
                      fileInputRef.current.value = '';
                    }
                  }}
                >
                  <option value="static">Static (Image)</option>
                  <option value="live">Live (Video)</option>
                </select>
              </label>
              <label className="form-field">
                <span>Status *</span>
                <select value={status} onChange={(event) => setStatus(event.target.value as 'published' | 'draft')}>
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </label>
            </div>
            <label className="form-field">
              <span>Rank (optional)</span>
              <input value={rank} onChange={(event) => setRank(event.target.value)} type="number" min="1" />
            </label>
            <label className="form-field">
              <span>Tags (comma separated)</span>
              <input value={tags} onChange={(event) => setTags(event.target.value)} />
            </label>
            <label className="form-field">
              <span>Categories (comma separated)</span>
              <input value={categories} onChange={(event) => setCategories(event.target.value)} />
            </label>
            <label className="form-field">
              <span>Media File *</span>
              <input
                ref={fileInputRef}
                type="file"
                accept={type === 'static' ? 'image/*' : 'video/*'}
                onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                required
              />
              {selectedFile && (
                <small style={{ display: 'block', marginTop: '4px', color: '#666' }}>
                  File size: {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                  {selectedFile.size >= 4 * 1024 * 1024 && (
                    <span style={{ color: '#0066cc', marginLeft: '8px' }}>(Will upload directly to Cloudinary)</span>
                  )}
                </small>
              )}
            </label>
            {uploadProgress !== null && uploadProgress < 100 && (
              <div style={{ marginTop: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <span style={{ fontSize: '14px' }}>Upload progress</span>
                  <span style={{ fontSize: '14px', fontWeight: '500' }}>{Math.round(uploadProgress)}%</span>
                </div>
                <div
                  style={{
                    width: '100%',
                    height: '8px',
                    backgroundColor: '#e0e0e0',
                    borderRadius: '4px',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${uploadProgress}%`,
                      height: '100%',
                      backgroundColor: '#0066cc',
                      transition: 'width 0.3s ease',
                    }}
                  />
                </div>
              </div>
            )}
            {error && <p className="form-error">{error}</p>}
          </form>
        </div>
        <footer className="modal-actions">
          <button type="button" className="button ghost" onClick={handleClose} disabled={isSubmitting}>
            Cancel
          </button>
          <button type="submit" className="button primary" disabled={isSubmitting} form="upload-form">
            {isSubmitting ? 'Uploading…' : 'Upload'}
          </button>
        </footer>
      </div>
    </div>
  );
}
