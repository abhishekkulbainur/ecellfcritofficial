import { Eye, EyeOff, Pencil, X } from 'lucide-react';

export default function FormModal({
  open,
  title,
  onClose,
  onSubmit,
  saving = false,
  submitLabel = 'Save',
  mode = 'edit',
  onModeChange,
  previewRender,
  onSaveDraft,
  onPublish,
  isCurrentlyPublished,
  children,
}) {
  if (!open) return null;

  const hasPreview = Boolean(previewRender) && typeof onModeChange === 'function';
  const hasDraftPublish = typeof onSaveDraft === 'function' && typeof onPublish === 'function';

  return (
    <div
      className="adm-modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !saving) onClose();
      }}
    >
      <div className="adm-modal" role="dialog" aria-modal="true" aria-label={title}>
        <div className="adm-modal-header">
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.6rem' }}>
            <h3 className="adm-modal-title">{title}</h3>
            {typeof isCurrentlyPublished === 'boolean' && (
              <span className={`adm-badge ${isCurrentlyPublished ? 'adm-badge-green' : 'adm-badge-gold'}`}>
                {isCurrentlyPublished ? 'Live' : 'Draft'}
              </span>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            {hasPreview && (
              <div className="adm-tabs" role="tablist" aria-label="Editor view mode">
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'edit'}
                  className={`adm-tab ${mode === 'edit' ? 'active' : ''}`}
                  onClick={() => onModeChange('edit')}
                >
                  <Pencil size={13} style={{ verticalAlign: 'text-bottom', marginRight: '0.3rem' }} />
                  Edit
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'preview'}
                  className={`adm-tab ${mode === 'preview' ? 'active' : ''}`}
                  onClick={() => onModeChange('preview')}
                >
                  <Eye size={13} style={{ verticalAlign: 'text-bottom', marginRight: '0.3rem' }} />
                  Preview
                </button>
              </div>
            )}

            <button
              type="button"
              className="icon-btn"
              onClick={onClose}
              disabled={saving}
              aria-label="Close modal"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', minHeight: 0, flex: 1 }}>
          <div className="adm-modal-body">
            {mode === 'preview' && hasPreview ? (
              <div className="adm-preview-wrap">
                {typeof previewRender === 'function' ? previewRender() : previewRender}
              </div>
            ) : (
              children
            )}
          </div>

          <div className="adm-modal-footer" style={{ flexWrap: 'wrap' }}>
            <button type="button" className="adm-btn adm-btn-outline" onClick={onClose} disabled={saving}>
              Cancel
            </button>

            {hasDraftPublish ? (
              <>
                <button
                  type="button"
                  className="adm-btn adm-btn-outline"
                  onClick={onSaveDraft}
                  disabled={saving}
                >
                  <EyeOff size={15} aria-hidden="true" />
                  {saving ? 'Saving...' : 'Save Draft'}
                </button>
                <button
                  type="button"
                  className="adm-btn adm-btn-primary"
                  onClick={onPublish}
                  disabled={saving}
                >
                  <Eye size={15} aria-hidden="true" />
                  {saving ? 'Publishing...' : 'Publish'}
                </button>
              </>
            ) : (
              <button type="submit" className="adm-btn adm-btn-primary" disabled={saving}>
                {saving ? 'Saving...' : submitLabel}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
