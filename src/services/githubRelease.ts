import { isPlaceholderRepo } from '../config/appConfig';

export interface ReleaseAsset {
  id: number;
  name: string;
  size: number;
  downloadCount: number;
  browserDownloadUrl: string;
  contentType: string;
  digest?: string | null;
}

export interface MobileRelease {
  tagName: string;
  name: string;
  publishedAt: string;
  body: string;
  htmlUrl: string;
  prerelease: boolean;
  assets: ReleaseAsset[];
  primaryAsset: ReleaseAsset | null;
  isDemoData: boolean;
  noReleasesYet: boolean;
  source: 'github-api' | 'cache' | 'demo' | 'pending-release';
  fallbackReleasesUrl: string;
}

interface GitHubAssetResponse {
  id: number;
  name: string;
  size: number;
  download_count: number;
  browser_download_url: string;
  content_type: string;
  digest?: string | null;
}

interface GitHubReleaseResponse {
  tag_name: string;
  name: string;
  published_at: string;
  body: string;
  html_url: string;
  prerelease: boolean;
  assets: GitHubAssetResponse[];
}

const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

function getCacheKey(repo: string): string {
  return `gh_release_cache_v2:${repo}`;
}

export function sanitizeReleaseNotes(markdown: string): string {
  const rawLines = markdown.split(/\r?\n/);
  const cleanedLines: string[] = [];
  let skipNewContributors = false;

  for (const rawLine of rawLines) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;

    if (/^#{1,6}\s*new contributors\b/i.test(trimmed)) {
      skipNewContributors = true;
      continue;
    }
    if (skipNewContributors) {
      if (/^#{1,6}\s+/.test(trimmed)) {
        skipNewContributors = false;
      } else {
        continue;
      }
    }

    // Drop GitHub auto-generated metadata lines
    if (
      /^\*{0,2}full changelog\*{0,2}\s*:/i.test(trimmed) ||
      /made their first contribution/i.test(trimmed) ||
      /\bby\s+@[\w-]+\s+in\s+https?:\/\/(?:www\.)?github\.com\//i.test(trimmed)
    ) {
      continue;
    }

    const isHeading = /^#{1,6}\s+/.test(trimmed);
    const isBullet = /^[-*•]\s+/.test(trimmed);
    const prefix = isHeading
      ? `${trimmed.match(/^#{1,6}\s+/)?.[0] ?? '### '}`
      : isBullet
        ? '- '
        : '';

    let text = trimmed
      .replace(/^#{1,6}\s+/, '')
      .replace(/^[-*•]\s+/, '')
      // Keep text of markdown links pointing to GitHub
      .replace(/\[([^\]]+)\]\(https?:\/\/(?:www\.)?github\.com\/[^)]+\)/gi, '$1')
      // Remove bare GitHub URLs
      .replace(/\s*\b(?:in|from|via|at|see)\s+https?:\/\/(?:www\.)?github\.com\/\S+/gi, '')
      .replace(/https?:\/\/(?:www\.)?github\.com\/\S+/gi, '')
      // Remove @mentions (not email addresses)
      .replace(/\s*\bby\s+@[\w-]+/gi, '')
      .replace(/(^|\s)@[\w-]+/g, '$1')
      // Remove PR / issue numbers like (#42) or #42
      .replace(/\s*\(\s*#\d+(?:\s*,\s*#\d+)*\s*\)/g, '')
      .replace(/\b(?:fix|fixes|fixed|close|closes|closed|resolve|resolves|resolved)\s+issues?\s+#\d+(?:\s*,\s*#\d+)*(?:\s+and\s+)?/gi, '')
      .replace(/\s*#\d+\b/g, '')
      .replace(/\s{2,}/g, ' ')
      .replace(/[:;,.\-–—]+\s*$/, (match) => (match.trim() === '.' ? '.' : ''))
      .trim();

    if (!text) continue;

    // Skip empty conventional-commit prefixes left after stripping issue refs
    if (/^(?:fix|feat|chore|docs|refactor|style|test|perf|ci|build)(?:\([^)]+\))?\s*:?$/i.test(text)) {
      continue;
    }

    cleanedLines.push(`${prefix}${text}`);
  }

  // Drop trailing or empty headings that have no content underneath them
  const finalLines: string[] = [];
  for (let i = 0; i < cleanedLines.length; i++) {
    const line = cleanedLines[i];
    if (/^#{1,6}\s+/.test(line)) {
      const next = cleanedLines[i + 1];
      if (!next || /^#{1,6}\s+/.test(next)) continue;
    }
    finalLines.push(line);
  }

  return finalLines.join('\n');
}

export function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '—';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / Math.pow(1024, i);
  return `${value.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

export function formatReleaseDate(isoDate: string): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date(isoDate));
  } catch {
    return isoDate;
  }
}

export function pickPrimaryAsset(
  assets: ReleaseAsset[],
  preferredMatch = '.apk'
): ReleaseAsset | null {
  if (!assets.length) return null;

  const lowerMatch = preferredMatch.toLowerCase();
  const matching = assets.filter((a) => a.name.toLowerCase().includes(lowerMatch));

  if (matching.length > 0) {
    const preferredOrder = [
      (name: string) => name.includes('universal') && !name.includes('debug') && !name.includes('unsigned'),
      (name: string) => !name.includes('debug') && !name.includes('unsigned'),
      (name: string) => name.includes('arm64'),
    ];
    for (const predicate of preferredOrder) {
      const hit = matching.find((a) => predicate(a.name.toLowerCase()));
      if (hit) return hit;
    }
    return matching[0];
  }

  const fallbackExt = ['.apk', '.aab', '.ipa', '.zip'];
  for (const ext of fallbackExt) {
    const hit = assets.find((a) => a.name.toLowerCase().endsWith(ext));
    if (hit) return hit;
  }

  return assets[0];
}

export function createDemoRelease(repo: string): MobileRelease {
  const safeRepo = isPlaceholderRepo(repo) ? 'ajayInbox/sms-expense-tracker' : repo;
  const baseReleaseUrl = `https://github.com/${safeRepo}/releases/latest`;
  const demoAssets: ReleaseAsset[] = [
    {
      id: 1,
      name: 'sms-expense-tracker-v1.0.0-release.apk',
      size: 14_200_000,
      downloadCount: 0,
      browserDownloadUrl: `${baseReleaseUrl}/download/sms-expense-tracker-v1.0.0-release.apk`,
      contentType: 'application/vnd.android.package-archive',
      digest: null,
    },
  ];

  return {
    tagName: 'v1.0.0',
    name: 'SMS Expense Tracker v1.0.0',
    publishedAt: new Date().toISOString(),
    body: [
      '### Highlights',
      '- Automatic expense logging for UPI, credit card, and bank SMS alerts',
      '- Private on-device SMS parsing — your raw messages never leave your phone',
      '- Accurate paise-level totals with automatic duplicate detection',
      '- Clean daily spending summary with online account sync & backup',
    ].join('\n'),
    htmlUrl: `https://github.com/${safeRepo}/releases`,
    prerelease: false,
    assets: demoAssets,
    primaryAsset: demoAssets[0],
    isDemoData: true,
    noReleasesYet: false,
    source: 'demo',
    fallbackReleasesUrl: `https://github.com/${safeRepo}/releases`,
  };
}

export function createPendingRelease(repo: string): MobileRelease {
  const releasesUrl = `https://github.com/${repo}/releases`;
  return {
    tagName: 'Coming Soon',
    name: 'Android App Launching Soon',
    publishedAt: new Date().toISOString(),
    body: [
      '### Almost Ready',
      '- The first public Android version is being finalized',
      '- Automatic expense tracking for bank, UPI, and card SMS alerts',
      '- Private on-device SMS parsing with cloud sync & backup — no bank login required',
    ].join('\n'),
    htmlUrl: releasesUrl,
    prerelease: false,
    assets: [],
    primaryAsset: null,
    isDemoData: false,
    noReleasesYet: true,
    source: 'pending-release',
    fallbackReleasesUrl: releasesUrl,
  };
}

function mapGitHubResponse(
  data: GitHubReleaseResponse,
  repo: string,
  preferredMatch: string,
  source: 'github-api' | 'cache'
): MobileRelease {
  const assets: ReleaseAsset[] = (data.assets || []).map((a) => ({
    id: a.id,
    name: a.name,
    size: a.size,
    downloadCount: a.download_count,
    browserDownloadUrl: a.browser_download_url,
    contentType: a.content_type,
    digest: a.digest ?? null,
  }));

  return {
    tagName: data.tag_name,
    name: data.name || data.tag_name,
    publishedAt: data.published_at,
    body: data.body || '',
    htmlUrl: data.html_url,
    prerelease: Boolean(data.prerelease),
    assets,
    primaryAsset: pickPrimaryAsset(assets, preferredMatch),
    isDemoData: false,
    noReleasesYet: false,
    source,
    fallbackReleasesUrl: `https://github.com/${repo}/releases/latest`,
  };
}

export async function fetchLatestMobileRelease(
  repo: string,
  preferredMatch = '.apk',
  forceRefresh = false
): Promise<{ release: MobileRelease; error: string | null }> {
  if (isPlaceholderRepo(repo)) {
    return {
      release: createDemoRelease(repo),
      error: null,
    };
  }

  // Check session cache first
  if (!forceRefresh && typeof sessionStorage !== 'undefined') {
    try {
      const raw = sessionStorage.getItem(getCacheKey(repo));
      if (raw) {
        const parsed = JSON.parse(raw) as {
          timestamp: number;
          empty?: boolean;
          data?: GitHubReleaseResponse;
        };
        if (Date.now() - parsed.timestamp < CACHE_TTL_MS) {
          if (parsed.empty) {
            return { release: createPendingRelease(repo), error: null };
          }
          if (parsed.data) {
            return {
              release: mapGitHubResponse(parsed.data, repo, preferredMatch, 'cache'),
              error: null,
            };
          }
        }
      }
    } catch {
      // Ignore storage errors
    }
  }

  const endpoint = `https://api.github.com/repos/${repo}/releases/latest`;
  try {
    const response = await fetch(endpoint, {
      headers: {
        Accept: 'application/vnd.github+json',
      },
    });

    if (!response.ok) {
      // /releases/latest returns 404 when no non-prerelease exists OR when 0 releases exist
      if (response.status === 404) {
        const listResp = await fetch(`https://api.github.com/repos/${repo}/releases?per_page=1`, {
          headers: { Accept: 'application/vnd.github+json' },
        });
        if (listResp.ok) {
          const releases = (await listResp.json()) as GitHubReleaseResponse[];
          if (releases.length > 0) {
            return {
              release: mapGitHubResponse(releases[0], repo, preferredMatch, 'github-api'),
              error: null,
            };
          }

          // Valid repository, just zero releases published yet
          if (typeof sessionStorage !== 'undefined') {
            try {
              sessionStorage.setItem(
                getCacheKey(repo),
                JSON.stringify({ timestamp: Date.now(), empty: true })
              );
            } catch {
              // Ignore storage errors
            }
          }
          return {
            release: createPendingRelease(repo),
            error: null,
          };
        }
      }

      const rateLimited = response.status === 403 || response.status === 429;
      throw new Error(
        rateLimited
          ? 'Live version check is temporarily busy. You can still download the app directly below.'
          : 'Unable to fetch the latest version info right now. You can still open the download page directly.'
      );
    }

    const data = (await response.json()) as GitHubReleaseResponse;

    if (typeof sessionStorage !== 'undefined') {
      try {
        sessionStorage.setItem(
          getCacheKey(repo),
          JSON.stringify({ timestamp: Date.now(), data })
        );
      } catch {
        // Ignore storage quota errors
      }
    }

    return {
      release: mapGitHubResponse(data, repo, preferredMatch, 'github-api'),
      error: null,
    };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Unable to check for the latest version right now.';
    return {
      release: {
        ...createDemoRelease(repo),
        isDemoData: true,
        fallbackReleasesUrl: `https://github.com/${repo}/releases/latest`,
        htmlUrl: `https://github.com/${repo}/releases`,
      },
      error: message,
    };
  }
}
