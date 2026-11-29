import {
  Database,
  FileCode2,
  Lock,
  RefreshCw,
  Server,
  ShieldCheck,
} from 'lucide-react';

const FEATURES = [
  {
    icon: Lock,
    title: 'Raw SMS Stays On-Device',
    description:
      'Raw SMS bodies (raw_sms_body) live exclusively in Android Room and are never included in sync payloads.',
  },
  {
    icon: FileCode2,
    title: 'Deterministic RE2J Parser',
    description:
      'A pure-Kotlin JVM :parser module executes linear-time RE2J regex rules locally—no flaky heuristics or server-side SMS reading.',
  },
  {
    icon: Database,
    title: 'Exact Integer Paise Math',
    description:
      'All monetary amounts are stored and synced as integer paise (Long / BIGINT), eliminating floating-point rounding errors.',
  },
  {
    icon: RefreshCw,
    title: 'Idempotent Deduplication',
    description:
      'Client-generated UUIDs and (user_id, sms_fingerprint) uniqueness prevent duplicate expenses across retries and re-scans.',
  },
  {
    icon: ShieldCheck,
    title: 'Masked Format Reporting',
    description:
      'When an SMS format isn’t recognized, SmsMasker strips numbers and personal tokens locally before sharing an anonymized template.',
  },
  {
    icon: Server,
    title: 'Self-Hostable Sync Backend',
    description:
      'Pair the offline-first Android app with the Spring Boot 3 + PostgreSQL 16 backend via Docker Compose for versioned rules and sync.',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Download Signed APK from GitHub',
    description:
      'Grab the latest signed release package directly from ajayInbox/sms-expense-tracker on GitHub Releases.',
  },
  {
    step: '02',
    title: 'Parse Bank & UPI SMS Locally',
    description:
      'The on-device :parser module extracts amount, merchant, and account from financial SMS alerts and saves them to Room.',
  },
  {
    step: '03',
    title: 'Optional Encrypted Sync',
    description:
      'Run completely offline on your phone or connect to your Spring Boot + PostgreSQL server to sync structured records and regex updates.',
  },
];

export function FeaturesSection() {
  return (
    <>
      <section id="features" className="section">
        <div className="container">
          <div className="section-header">
            <div className="section-eyebrow">Privacy by Construction</div>
            <h2 className="section-title">Built for accuracy, offline resilience & trust</h2>
            <p className="section-desc">
              A hybrid architecture where sensitive SMS parsing happens strictly on your Android
              device, paired with an optional self-hosted Spring Boot backend.
            </p>
          </div>

          <div className="features-grid">
            {FEATURES.map((item) => {
              const Icon = item.icon;
              return (
                <article key={item.title} className="feature-card">
                  <div className="feature-icon" aria-hidden="true">
                    <Icon size={22} />
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="section" style={{ paddingTop: 24 }}>
        <div className="container">
          <div className="section-header">
            <div className="section-eyebrow">How It Works</div>
            <h2 className="section-title">From bank SMS to exact ledger entries</h2>
            <p className="section-desc">
              Install the signed Android package from GitHub Releases and start tracking expenses
              in seconds.
            </p>
          </div>

          <div className="steps-grid">
            {STEPS.map((item) => (
              <div key={item.step} className="step-card">
                <div className="step-number">STEP {item.step}</div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
