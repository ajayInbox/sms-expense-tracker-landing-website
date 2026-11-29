import { useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  Check,
  Clock,
  Copy,
  Download,
  ExternalLink,
  HardDrive,
  Package,
  RefreshCw,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { appConfig } from '../config/appConfig';
import {
  formatBytes,
  formatReleaseDate,
  MobileRelease,
  ReleaseAsset,
} from '../services/githubRelease';

interface DownloadCenterProps {
  release: MobileRelease;
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
}

function ReleaseNotesView({ markdown }: { markdown: string }) {
  const lines = markdown
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return <p className="release-notes-content">Includes stability and accuracy improvements.</p>;
  }

  const elements: Array<{ type: 'heading' | 'list' | 'text'; items: string[] }> = [];

  for (const line of lines) {
    if (line.startsWith('#')) {
      elements.push({ type: 'heading', items: [line.replace(/^#+\s*/, '')] });
    } else if (/^[-*•]\s+/.test(line)) {
      const cleaned = line.replace(/^[-*•]\s+/, '').replace(/\*\*(.*?)\*\*/g, '$1');
      const last = elements[elements.length - 1];
      if (last && last.type === 'list') {
        last.items.push(cleaned);
      } else {
        elements.push({ type: 'list', items: [cleaned] });
      }
    } else {
      elements.push({ type: 'text', items: [line.replace(/\*\*(.*?)\*\*/g, '$1')] });
    }
  }

  return (
    <div className="release-notes-content">
      {elements.map((block, index) => {
        if (block.type === 'heading') {
          return (
            <div
              key={index}
              style={{
                color: 'var(--text-primary)',
                fontWeight: 600,
                marginTop: index === 0 ? 0 : 12,
                marginBottom: 4,
              }}
            >
              {block.items[0]}
            </div>
          );
        }
        if (block.type === 'list') {
          return (
            <ul key={index}>
              {block.items.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          );
        }
        return (
          <p key={index} style={{ margin: '6px 0' }}>
            {block.items[0]}
          </p>
        );
      })}
    </div>
  );
}

export function DownloadCenter({ release, loading, error, onRefresh }: DownloadCenterProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const primary = release.primaryAsset;

  const handleCopy = async (value: string, id: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  const renderAssetButton = (asset: ReleaseAsset) => (
    <a
      href={asset.browserDownloadUrl}
      className="icon-btn"
      style={{
        background: 'var(--accent-soft)',
        borderColor: 'rgba(16, 185, 129, 0.35)',
        color: 'var(--accent-bright)',
      }}
    >
      <Download size={14} />
      <span>Download</span>
    </a>
  );

  return (
    <section id="download" className="section">
      <div className="container">
        <div className="section-header">
          <div className="section-eyebrow">Free Android App</div>
          <h2 className="section-title">Download {appConfig.appName} for your phone</h2>
          <p className="section-desc">
            Always get the newest official Android release here—free to use, no ads, and no
            account sign-up required.
          </p>
        </div>

        <div className="download-panel">
          {error && (
            <div className="status-banner warning" role="status">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <AlertTriangle size={16} />
                {error}
              </span>
              <a
                href={release.fallbackReleasesUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="icon-btn"
              >
                Open Download Mirror <ExternalLink size={13} />
              </a>
            </div>
          )}

          <div className="download-header">
            <div>
              <div className="release-title-row">
                <h3
                  style={{
                    margin: 0,
                    fontFamily: 'var(--font-display)',
                    fontSize: '1.35rem',
                  }}
                >
                  {release.name}
                </h3>
                <span className="release-version-badge">{release.tagName}</span>
                {release.noReleasesYet && <span className="demo-badge">Coming Soon</span>}
              </div>
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                Official signed Android installer · Safe &amp; verified build
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={onRefresh}
                disabled={loading}
              >
                <RefreshCw size={14} className={loading ? 'spin' : undefined} />
                <span>{loading ? 'Checking...' : 'Check for Updates'}</span>
              </button>
            </div>
          </div>

          <div className="download-grid">
            {/* Left column: Primary download */}
            <div>
              <div className="primary-asset-box">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    fontWeight: 700,
                    fontSize: '1.05rem',
                  }}
                >
                  {release.noReleasesYet ? (
                    <Clock size={20} style={{ color: 'var(--amber)' }} />
                  ) : (
                    <Smartphone size={20} style={{ color: 'var(--accent-bright)' }} />
                  )}
                  <span>
                    {release.noReleasesYet
                      ? 'First public Android release is on the way'
                      : `${appConfig.appName} for Android`}
                  </span>
                </div>

                {release.noReleasesYet ? (
                  <>
                    <p
                      style={{
                        color: 'var(--text-secondary)',
                        fontSize: '0.94rem',
                        margin: '12px 0 20px',
                      }}
                    >
                      We’re putting the finishing touches on our first public Android download.
                      Check back shortly or tap below to see if the release has gone live.
                    </p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                      <button
                        type="button"
                        className="btn btn-primary btn-lg"
                        onClick={onRefresh}
                        disabled={loading}
                      >
                        <RefreshCw size={17} />
                        <span>{loading ? 'Checking...' : 'Check Availability'}</span>
                      </button>
                      <a
                        href={release.htmlUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-secondary"
                      >
                        <span>Release Updates</span>
                        <ExternalLink size={16} />
                      </a>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="asset-meta-list">
                      <span>
                        <Calendar size={15} />
                        Updated {formatReleaseDate(release.publishedAt)}
                      </span>
                      <span>
                        <HardDrive size={15} />
                        {primary ? formatBytes(primary.size) : 'Lightweight download'}
                      </span>
                      <span>
                        <Package size={15} />
                        {appConfig.minAndroidVersion}
                      </span>
                      {primary && primary.downloadCount > 0 && (
                        <span>
                          <Download size={15} />
                          {primary.downloadCount.toLocaleString()} downloads
                        </span>
                      )}
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                      {primary ? (
                        <a href={primary.browserDownloadUrl} className="btn btn-primary btn-lg">
                          <Download size={18} />
                          <span>Download for Android ({release.tagName})</span>
                        </a>
                      ) : (
                        <a
                          href={release.fallbackReleasesUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-primary btn-lg"
                        >
                          <Download size={18} />
                          <span>Download App ({release.tagName})</span>
                        </a>
                      )}

                      {primary && (
                        <button
                          type="button"
                          className="btn btn-secondary"
                          onClick={() => handleCopy(primary.browserDownloadUrl, 'primary-url')}
                        >
                          {copiedId === 'primary-url' ? <Check size={16} /> : <Copy size={16} />}
                          <span>
                            {copiedId === 'primary-url'
                              ? 'Download Link Copied'
                              : 'Send Link to Phone'}
                          </span>
                        </button>
                      )}
                    </div>

                    <div
                      style={{
                        marginTop: 16,
                        paddingTop: 14,
                        borderTop: '1px solid var(--border-subtle)',
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 8,
                        fontSize: '0.8rem',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <ShieldCheck size={14} style={{ color: 'var(--accent-bright)' }} />
                        Signed official Android package (.apk)
                      </span>
                      {primary?.digest && (
                        <button
                          type="button"
                          className="icon-btn"
                          onClick={() => handleCopy(primary.digest || '', 'sha256')}
                          title="Copy file verification checksum"
                        >
                          {copiedId === 'sha256' ? <Check size={12} /> : <Copy size={12} />}
                          <span>{copiedId === 'sha256' ? 'Checksum Copied' : 'Copy Checksum'}</span>
                        </button>
                      )}
                    </div>
                  </>
                )}
              </div>

              {release.assets.length > 1 && (
                <div className="asset-variants">
                  <div
                    style={{
                      fontSize: '0.84rem',
                      fontWeight: 600,
                      color: 'var(--text-secondary)',
                    }}
                  >
                    Other Android Downloads ({release.assets.length})
                  </div>
                  {release.assets.map((asset) => (
                    <div key={asset.id} className="variant-row">
                      <div className="variant-info">
                        <div className="variant-name">{asset.name}</div>
                        <div className="variant-sub">
                          {formatBytes(asset.size)}
                          {asset.downloadCount > 0
                            ? ` · ${asset.downloadCount.toLocaleString()} downloads`
                            : ''}
                        </div>
                      </div>
                      <div className="variant-actions">{renderAssetButton(asset)}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Right column: Release notes + easy install steps */}
            <div className="release-notes-box">
              <h4>
                {release.noReleasesYet
                  ? 'What’s Coming in v1.0'
                  : `What’s new in ${release.tagName}`}
              </h4>
              <ReleaseNotesView markdown={release.body} />

              <div
                style={{
                  marginTop: 'auto',
                  paddingTop: 14,
                  borderTop: '1px solid var(--border-subtle)',
                  fontSize: '0.85rem',
                  color: 'var(--text-secondary)',
                  lineHeight: 1.6,
                }}
              >
                <strong style={{ color: 'var(--text-primary)', display: 'block', marginBottom: 4 }}>
                  How to install on Android (takes 30 seconds):
                </strong>
                1. Tap <strong>Download for Android</strong> on your phone.
                <br />
                2. Open the downloaded file from your notification bar or <strong>Files</strong>{' '}
                app.
                <br />
                3. Allow installation from your browser when prompted, then tap{' '}
                <strong>Install</strong>.
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
