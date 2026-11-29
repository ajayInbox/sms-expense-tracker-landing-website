import { FormEvent, useState } from 'react';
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
  Shield,
  Smartphone,
} from 'lucide-react';
import { appConfig, isPlaceholderRepo } from '../config/appConfig';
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
  repo: string;
  onRefresh: () => void;
  onChangeRepo: (newRepo: string) => void;
}

function ReleaseNotesView({ markdown }: { markdown: string }) {
  const lines = markdown
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return <p className="release-notes-content">No release notes provided for this version.</p>;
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

export function DownloadCenter({
  release,
  loading,
  error,
  repo,
  onRefresh,
  onChangeRepo,
}: DownloadCenterProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [repoInput, setRepoInput] = useState(isPlaceholderRepo(repo) ? '' : repo);

  const primary = release.primaryAsset;
  const placeholderMode = isPlaceholderRepo(repo);

  const handleCopy = async (value: string, id: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleRepoSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = repoInput.trim();
    if (/^[\w.-]+\/[\w.-]+$/.test(trimmed)) {
      onChangeRepo(trimmed);
    }
  };

  const renderAssetButton = (asset: ReleaseAsset) => {
    if (placeholderMode) {
      return (
        <span
          className="icon-btn"
          title="Configure VITE_GITHUB_REPO in .env to enable live downloads"
        >
          Demo Link
        </span>
      );
    }

    return (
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
        <span>APK</span>
      </a>
    );
  };

  return (
    <section id="download" className="section">
      <div className="container">
        <div className="section-header">
          <div className="section-eyebrow">Direct From GitHub Releases</div>
          <h2 className="section-title">Download the latest Android release</h2>
          <p className="section-desc">
            Connected directly to{' '}
            <span className="mono" style={{ color: 'var(--text-primary)' }}>
              {repo}
            </span>{' '}
            so every download fetches the newest signed APK package automatically.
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
                Open GitHub Releases <ExternalLink size={13} />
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
                {release.noReleasesYet && (
                  <span className="demo-badge">Awaiting First Release Tag</span>
                )}
                {release.isDemoData && !release.noReleasesYet && (
                  <span className="demo-badge">Fallback Preview</span>
                )}
              </div>
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                Source repository:{' '}
                <a
                  href={`https://github.com/${repo}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mono"
                  style={{ color: 'var(--accent-bright)' }}
                >
                  {repo}
                </a>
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
                <span>{loading ? 'Checking GitHub...' : 'Check Latest'}</span>
              </button>
              <a
                href={release.htmlUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary btn-sm"
              >
                <span>View on GitHub</span>
                <ExternalLink size={14} />
              </a>
            </div>
          </div>

          <div className="download-grid">
            {/* Left column: Primary download + variants */}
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
                      ? 'No signed APK published yet'
                      : primary
                        ? primary.name
                        : `${appConfig.appName} Android Package`}
                  </span>
                </div>

                {release.noReleasesYet ? (
                  <>
                    <p
                      style={{
                        color: 'var(--text-secondary)',
                        fontSize: '0.92rem',
                        margin: '12px 0 20px',
                      }}
                    >
                      This website is wired to <span className="mono">{repo}</span>. As soon as
                      your GitHub Actions workflow publishes the first signed{' '}
                      <span className="mono">.apk</span> release, the direct download button,
                      file size, and SHA-256 digest will appear here automatically.
                    </p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                      <a
                        href={release.htmlUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-primary btn-lg"
                      >
                        <ExternalLink size={18} />
                        <span>Open GitHub Releases Page</span>
                      </a>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={onRefresh}
                        disabled={loading}
                      >
                        <RefreshCw size={16} />
                        <span>Re-check Now</span>
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="asset-meta-list">
                      <span>
                        <Calendar size={15} />
                        {formatReleaseDate(release.publishedAt)}
                      </span>
                      <span>
                        <HardDrive size={15} />
                        {primary ? formatBytes(primary.size) : 'See GitHub'}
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
                      {primary && !placeholderMode ? (
                        <a href={primary.browserDownloadUrl} className="btn btn-primary btn-lg">
                          <Download size={18} />
                          <span>Download Latest APK ({release.tagName})</span>
                        </a>
                      ) : (
                        <a
                          href={release.fallbackReleasesUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-primary btn-lg"
                        >
                          <Download size={18} />
                          <span>Download from GitHub ({release.tagName})</span>
                        </a>
                      )}

                      {primary && (
                        <button
                          type="button"
                          className="btn btn-secondary"
                          onClick={() => handleCopy(primary.browserDownloadUrl, 'primary-url')}
                        >
                          {copiedId === 'primary-url' ? <Check size={16} /> : <Copy size={16} />}
                          <span>{copiedId === 'primary-url' ? 'Link Copied' : 'Copy APK Link'}</span>
                        </button>
                      )}
                    </div>

                    {primary?.digest && (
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
                          fontSize: '0.78rem',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        <span className="mono" style={{ wordBreak: 'break-all' }}>
                          <Shield
                            size={13}
                            style={{
                              verticalAlign: 'middle',
                              marginRight: 6,
                              color: 'var(--accent-bright)',
                            }}
                          />
                          {primary.digest.slice(0, 38)}...
                        </span>
                        <button
                          type="button"
                          className="icon-btn"
                          onClick={() => handleCopy(primary.digest || '', 'sha256')}
                        >
                          {copiedId === 'sha256' ? <Check size={12} /> : <Copy size={12} />}
                          <span>{copiedId === 'sha256' ? 'Copied SHA-256' : 'Copy SHA-256'}</span>
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>

              {release.assets.length > 0 && (
                <div className="asset-variants">
                  <div
                    style={{
                      fontSize: '0.84rem',
                      fontWeight: 600,
                      color: 'var(--text-secondary)',
                    }}
                  >
                    All Release Packages ({release.assets.length})
                  </div>
                  {release.assets.map((asset) => (
                    <div key={asset.id} className="variant-row">
                      <div className="variant-info">
                        <div className="variant-name">{asset.name}</div>
                        <div className="variant-sub">
                          {formatBytes(asset.size)} · {asset.downloadCount.toLocaleString()}{' '}
                          downloads
                        </div>
                      </div>
                      <div className="variant-actions">
                        {asset.digest && (
                          <button
                            type="button"
                            className="icon-btn"
                            onClick={() => handleCopy(asset.digest || '', `sha-${asset.id}`)}
                          >
                            {copiedId === `sha-${asset.id}` ? (
                              <Check size={12} />
                            ) : (
                              <Copy size={12} />
                            )}
                            <span>SHA-256</span>
                          </button>
                        )}
                        {renderAssetButton(asset)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Right column: Release notes + install quick steps */}
            <div className="release-notes-box">
              <h4>
                {release.noReleasesYet
                  ? 'Release Pipeline Status'
                  : `What’s new in ${release.tagName}`}
              </h4>
              <ReleaseNotesView markdown={release.body} />

              <div
                style={{
                  marginTop: 'auto',
                  paddingTop: 14,
                  borderTop: '1px solid var(--border-subtle)',
                  fontSize: '0.83rem',
                  color: 'var(--text-secondary)',
                }}
              >
                <strong style={{ color: 'var(--text-primary)' }}>Quick Android Install:</strong>{' '}
                Download the signed <span className="mono">.apk</span> file, tap to open it, and
                permit installation from your browser when prompted.
              </div>
            </div>
          </div>

          {/* Live Repo Switcher Bar */}
          <div className="repo-tester-bar">
            <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
              <strong style={{ color: 'var(--text-primary)' }}>Repository override:</strong>{' '}
              Default is <span className="mono">VITE_GITHUB_REPO</span>, or preview any public{' '}
              <span className="mono">owner/repo</span> live:
            </div>
            <form className="repo-form" onSubmit={handleRepoSubmit}>
              <input
                type="text"
                className="repo-input"
                placeholder="owner/repo"
                value={repoInput}
                onChange={(e) => setRepoInput(e.target.value)}
                aria-label="GitHub repository in owner/repo format"
              />
              <button type="submit" className="btn btn-secondary btn-sm">
                Load Release
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
