import { useCallback, useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Download, ShieldCheck, Smartphone } from 'lucide-react';
import { appConfig, isPlaceholderRepo } from './config/appConfig';
import {
  createDemoRelease,
  fetchLatestMobileRelease,
  formatBytes,
  MobileRelease,
} from './services/githubRelease';
import { Navbar } from './components/Navbar';
import { PhoneMockup } from './components/PhoneMockup';
import { FeaturesSection } from './components/FeaturesSection';
import { DownloadCenter } from './components/DownloadCenter';
import { FaqSection } from './components/FaqSection';
import { Footer } from './components/Footer';

export function App() {
  const [repo] = useState<string>(appConfig.githubRepo);
  const [release, setRelease] = useState<MobileRelease>(() => createDemoRelease(appConfig.githubRepo));
  const [loading, setLoading] = useState<boolean>(!isPlaceholderRepo(appConfig.githubRepo));
  const [error, setError] = useState<string | null>(null);

  const loadRelease = useCallback(
    async (targetRepo: string, forceRefresh = false) => {
      setLoading(true);
      setError(null);
      const result = await fetchLatestMobileRelease(
        targetRepo,
        appConfig.preferredAssetMatch,
        forceRefresh
      );
      setRelease(result.release);
      setError(result.error);
      setLoading(false);
    },
    []
  );

  useEffect(() => {
    void loadRelease(repo, false);
  }, [repo, loadRelease]);

  const primaryAsset = release.primaryAsset;
  const canDirectDownload =
    !isPlaceholderRepo(repo) && !release.noReleasesYet && Boolean(primaryAsset);

  return (
    <div className="page-shell">
      <div className="ambient-bg" aria-hidden="true" />
      <div className="grid-overlay" aria-hidden="true" />

      <Navbar latestVersion={release.noReleasesYet || release.isDemoData ? undefined : release.tagName} />

      <main>
        {/* Hero */}
        <section className="hero">
          <div className="container hero-grid">
            <div>
              <div className="pill-badge">
                <ShieldCheck size={15} />
                <span>
                  {release.noReleasesYet || release.isDemoData
                    ? '100% Private · On-Device SMS Parsing'
                    : `100% Private · Android ${release.tagName} Available`}
                </span>
              </div>

              <h1 className="hero-title">
                Track every UPI, card &amp; bank spend{' '}
                <span className="gradient-text">automatically and privately.</span>
              </h1>

              <p className="hero-subtitle">
                {appConfig.appName} turns your bank, credit card, and UPI alerts into a clear,
                organized expense tracker—with zero manual typing and zero bank logins. Your
                messages never leave your phone.
              </p>

              <div className="hero-cta-row">
                {canDirectDownload && primaryAsset ? (
                  <a href={primaryAsset.browserDownloadUrl} className="btn btn-primary btn-lg">
                    <Download size={18} />
                    <span>
                      Download for Android ({formatBytes(primaryAsset.size)})
                    </span>
                  </a>
                ) : (
                  <a href="#download" className="btn btn-primary btn-lg">
                    <Download size={18} />
                    <span>
                      {release.noReleasesYet
                        ? 'Get Android App'
                        : `Download App (${release.tagName})`}
                    </span>
                  </a>
                )}

                <a href="#how-it-works" className="btn btn-secondary btn-lg">
                  <span>See How It Works</span>
                  <ArrowRight size={17} />
                </a>
              </div>

              <div className="hero-meta-strip">
                <span className="hero-meta-item">
                  <Smartphone size={15} />
                  {appConfig.minAndroidVersion}
                </span>
                <span className="hero-meta-item">
                  <CheckCircle2 size={15} />
                  No Bank Passwords Needed
                </span>
                <span className="hero-meta-item">
                  <CheckCircle2 size={15} />
                  Offline-First with Cloud Sync
                </span>
              </div>
            </div>

            <PhoneMockup />
          </div>
        </section>

        <FeaturesSection />

        <DownloadCenter
          release={release}
          loading={loading}
          error={error}
          onRefresh={() => void loadRelease(repo, true)}
        />

        <FaqSection />
      </main>

      <Footer repo={repo} />
    </div>
  );
}

export default App;
