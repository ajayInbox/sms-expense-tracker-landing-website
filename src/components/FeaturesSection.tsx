import {
  Calculator,
  Cloud,
  CopyCheck,
  EyeOff,
  Lock,
  Sparkles,
} from 'lucide-react';

const FEATURES = [
  {
    icon: Lock,
    title: 'Your SMS Never Leaves Your Phone',
    description:
      'Every bank alert is read and parsed directly on your device. Your raw SMS messages, personal chats, and OTPs are never sent to any external server.',
  },
  {
    icon: Sparkles,
    title: 'Zero Manual Entry',
    description:
      'Paid via UPI, debit card, or credit card? Your expense, merchant name, and remaining balance are logged automatically the moment the SMS arrives.',
  },
  {
    icon: Calculator,
    title: 'Accurate Down to the Paise',
    description:
      'Your daily totals, monthly budgets, and account balances always add up cleanly—no rounding slips or missing change.',
  },
  {
    icon: CopyCheck,
    title: 'No Duplicate Entries',
    description:
      'Smart transaction matching ensures an expense is only counted once, even if you re-scan your inbox or receive follow-up alerts.',
  },
  {
    icon: EyeOff,
    title: 'Ignores OTPs & Personal Chats',
    description:
      'Only real bank and payment alerts are tracked. Personal conversations, delivery updates, and one-time passwords are skipped automatically.',
  },
  {
    icon: Cloud,
    title: 'Offline-First with Cloud Sync',
    description:
      'Check your saved spending even in low-network areas. Sign in to securely sync and back up your transactions online.',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Install on Your Android Phone',
    description:
      'Download the app below, install it in under a minute, and sign in—no bank password needed.',
  },
  {
    step: '02',
    title: 'Allow SMS Read Access',
    description:
      'Grant permission once so the app can spot incoming bank, card, and UPI alerts—keeping your raw SMS messages strictly on your phone.',
  },
  {
    step: '03',
    title: 'See Every Spend Organized',
    description:
      'View your daily spending by merchant, payment method, and category automatically—always accurate and always private.',
  },
];

export function FeaturesSection() {
  return (
    <>
      <section id="features" className="section">
        <div className="container">
          <div className="section-header">
            <div className="section-eyebrow">Why People Switch</div>
            <h2 className="section-title">Effortless tracking without giving up your privacy</h2>
            <p className="section-desc">
              Most expense trackers either ask for your bank password or upload your text messages
              to the cloud. We parse your SMS directly on your phone and only sync your organized
              expenses.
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
            <h2 className="section-title">Ready in 60 seconds, automatic forever</h2>
            <p className="section-desc">
              Once installed, your expenses organize themselves in the background every time you
              make a payment.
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
