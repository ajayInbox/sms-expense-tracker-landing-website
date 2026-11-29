export interface AppConfig {
  appName: string;
  tagline: string;
  githubRepo: string;
  preferredAssetMatch: string;
  minAndroidVersion: string;
  supportEmail: string;
}

const DEFAULT_GITHUB_REPO = 'ajayInbox/sms-expense-tracker';

function getRepoFromQueryOrEnv(): string {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const repoParam = params.get('repo')?.trim();
    if (repoParam && /^[\w.-]+\/[\w.-]+$/.test(repoParam)) {
      return repoParam;
    }
  }
  const envRepo = import.meta.env.VITE_GITHUB_REPO?.trim();
  return envRepo || DEFAULT_GITHUB_REPO;
}

export const appConfig: AppConfig = {
  appName: import.meta.env.VITE_APP_NAME?.trim() || 'SMS Expense Tracker',
  tagline: 'Automatic expense tracking from your bank & UPI alerts—100% private on your phone.',
  githubRepo: getRepoFromQueryOrEnv(),
  preferredAssetMatch: import.meta.env.VITE_ASSET_MATCH?.trim() || '.apk',
  minAndroidVersion: 'Android 8.0 or newer',
  supportEmail: 'hello@pulseledger.app',
};

export function isPlaceholderRepo(repo: string): boolean {
  return !repo || !repo.includes('/') || repo.startsWith('your-username/');
}
