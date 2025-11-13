import { FormEvent, useRef, useState } from 'react';

interface UploadDialogProps {
  open: boolean;
  onClose: () => void;
  onUpload: (formData: FormData) => Promise<void>;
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
  const [error, setError] = useState<string | null>(null);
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

    try {
      await onUpload(formData);
      handleClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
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
              <input ref={fileInputRef} type="file" accept={type === 'static' ? 'image/*' : 'video/*'} required />
            </label>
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
