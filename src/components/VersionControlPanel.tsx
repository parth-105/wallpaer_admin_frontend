import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchVersionConfig, updateVersionConfig, VersionConfig } from '../api/version';

export function VersionControlPanel() {
  const queryClient = useQueryClient();
  const [formState, setFormState] = useState<VersionConfig>({
    minVersionCode: 1,
    preReleaseBlocked: false,
    playStoreUrl: 'https://play.google.com/store/apps/details?id=com.live.wallpaper.a3d.a4k',
    message: 'This pre-release test version has ended. Please update to the official version on Google Play.',
  });
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const versionQuery = useQuery({
    queryKey: ['versionConfig'],
    queryFn: fetchVersionConfig,
  });

  useEffect(() => {
    if (versionQuery.data) {
      setFormState(versionQuery.data);
    }
  }, [versionQuery.data]);

  const saveMutation = useMutation({
    mutationFn: (newConfig: VersionConfig) => updateVersionConfig(newConfig),
    onSuccess: (updated) => {
      setFormState(updated);
      queryClient.invalidateQueries({ queryKey: ['versionConfig'] });
      setToastMessage('✅ Version settings saved successfully! Changes are live immediately.');
      setTimeout(() => setToastMessage(null), 4000);
    },
    onError: (error: any) => {
      setToastMessage(`❌ Error: ${error?.response?.data?.message || 'Failed to save settings'}`);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveMutation.mutate(formState);
  };

  if (versionQuery.isLoading) {
    return <div className="status-message">Loading version configuration…</div>;
  }

  if (versionQuery.isError) {
    return <div className="status-error">Failed to load version config from server.</div>;
  }

  return (
    <div style={{ maxWidth: 720, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 20 }}>
      {toastMessage && (
        <div
          style={{
            padding: '12px 16px',
            borderRadius: 8,
            backgroundColor: toastMessage.startsWith('✅') ? '#059669' : '#dc2626',
            color: '#ffffff',
            fontWeight: 600,
            fontSize: 14,
          }}
        >
          {toastMessage}
        </div>
      )}

      <div
        style={{
          background: '#1e293b',
          borderRadius: 16,
          padding: 24,
          border: '1px solid #334155',
          boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
          <span style={{ fontSize: 28 }}>🚀</span>
          <div>
            <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: '#f8fafc' }}>
              App Release & Pre-Release Control
            </h2>
            <p style={{ margin: '4px 0 0', fontSize: 13, color: '#94a3b8' }}>
              Control mobile app test build expiration and force update settings without redeploying code.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Pre-Release Block Toggle */}
          <div
            style={{
              padding: 16,
              background: formState.preReleaseBlocked ? '#451a03' : '#0f172a',
              borderRadius: 12,
              border: `1px solid ${formState.preReleaseBlocked ? '#f59e0b' : '#334155'}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div style={{ fontWeight: 700, fontSize: 15, color: '#f8fafc' }}>
                🛑 Block All Pre-Release Test Builds
              </div>
              <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 2 }}>
                When enabled, pre-release builds distributed to friends/family are immediately locked.
              </div>
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={formState.preReleaseBlocked}
                onChange={(e) => setFormState({ ...formState, preReleaseBlocked: e.target.checked })}
                style={{ width: 22, height: 22, accentColor: '#f59e0b', cursor: 'pointer' }}
              />
              <span style={{ fontWeight: 700, color: formState.preReleaseBlocked ? '#f59e0b' : '#94a3b8' }}>
                {formState.preReleaseBlocked ? 'BLOCKED' : 'ALLOWING'}
              </span>
            </label>
          </div>

          {/* Minimum Allowed Version Code */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label style={{ fontWeight: 600, fontSize: 14, color: '#cbd5e1' }}>
              Minimum Allowed Version Code (Build Number)
            </label>
            <input
              type="number"
              min={1}
              value={formState.minVersionCode}
              onChange={(e) => setFormState({ ...formState, minVersionCode: parseInt(e.target.value, 10) || 1 })}
              style={{
                background: '#0f172a',
                border: '1px solid #334155',
                borderRadius: 8,
                padding: '10px 14px',
                color: '#f8fafc',
              }}
            />
            <span style={{ fontSize: 12, color: '#64748b' }}>
              Mobile apps with a versionCode lower than this number will be prompted to update.
            </span>
          </div>

          {/* Google Play Store URL */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label style={{ fontWeight: 600, fontSize: 14, color: '#cbd5e1' }}>Google Play Store URL</label>
            <input
              type="url"
              value={formState.playStoreUrl}
              onChange={(e) => setFormState({ ...formState, playStoreUrl: e.target.value })}
              style={{
                background: '#0f172a',
                border: '1px solid #334155',
                borderRadius: 8,
                padding: '10px 14px',
                color: '#f8fafc',
              }}
              placeholder="https://play.google.com/store/apps/details?id=..."
            />
          </div>

          {/* Custom Blocked Expiration Message */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label style={{ fontWeight: 600, fontSize: 14, color: '#cbd5e1' }}>
              Blocked Build Message (Shown to Testers)
            </label>
            <textarea
              rows={3}
              value={formState.message}
              onChange={(e) => setFormState({ ...formState, message: e.target.value })}
              style={{
                background: '#0f172a',
                border: '1px solid #334155',
                borderRadius: 8,
                padding: '10px 14px',
                color: '#f8fafc',
                resize: 'vertical',
              }}
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="button primary"
            disabled={saveMutation.isPending}
            style={{
              height: 44,
              fontWeight: 700,
              fontSize: 15,
              marginTop: 10,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
            }}
          >
            {saveMutation.isPending ? 'Saving Configuration…' : '💾 Save Version Settings'}
          </button>
        </form>
      </div>
    </div>
  );
}
