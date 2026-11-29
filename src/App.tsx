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
  const [repo, setRepo] = useState<string>(appConfig.githubRepo);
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

  const handleRepoChange = (newRepo: string) => {
    setRepo(newRepo);
  };

  const primaryAsset = release.primaryAsset;
  const canDirectDownload =
    !isPlaceholderRepo(repo) && !release.noReleasesYet && Boolean(primaryAsset);

  return (
    <div className="page-shell">
      <div className="ambient-bg" aria-hidden="true" />
      <div className="grid-overlay" aria-hidden="true" />

      <Navbar
        latestVersion={release.noReleasesYet ? undefined : release.tagName}
        repo={repo}
      />

      <main>
        {/* Hero */}
        <section className="hero">
          <div className="container hero-grid">
            <div>
              <div className="pill-badge">
                <ShieldCheck size={15} />
                <span>
                  {release.noReleasesYet
                    ? 'Privacy by Construction · Offline-First Android'
                    : `Privacy by Construction · Latest ${release.tagName} on GitHub`}
                </span>
              </div>

              <h1 className="hero-title">
                Every bank SMS parsed{' '}
                <span className="gradient-text">on your phone, never uploaded.</span>
              </h1>

              <p className="hero-subtitle">
                {appConfig.appName} turns bank, credit card, and UPI SMS alerts into exact
                expense records using deterministic on-device RE2J parsing. Raw SMS bodies stay
                exclusively in local Android Room storage.
              </p>

              <div className="hero-cta-row">
                {canDirectDownload && primaryAsset ? (
                  <a href={primaryAsset.browserDownloadUrl} className="btn btn-primary btn-lg">
                    <Download size={18} />
                    <span>
                      Download APK {release.tagName} ({formatBytes(primaryAsset.size)})
                    </span>
                  </a>
                ) : (
                  <a href="#download" className="btn btn-primary btn-lg">
                    <Download size={18} />
                    <span>
                      {release.noReleasesYet
                        ? 'View Release Status'
                        : `Download Latest App (${release.tagName})`}
                    </span>
                  </a>
                )}

                <a href="#features" className="btn btn-secondary btn-lg">
                  <span>Explore Architecture</span>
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
                  Raw SMS Never Leaves Device
                </span>
                <span className="hero-meta-item">
                  <CheckCircle2 size={15} />
                  Exact Integer Paise Math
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
          repo={repo}
          onRefresh={() => void loadRelease(repo, true)}
          onChangeRepo={handleRepoChange}
        />

        <FaqSection />
      </main>

      <Footer repo={repo} />
    </div>
  );
}

export default App;
