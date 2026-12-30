import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

const FAQS = [
  {
    q: 'Does the app read my personal messages or OTPs?',
    a: 'No. It only looks at official bank, card, and UPI transaction alerts. Personal chats, delivery updates, and OTP messages are ignored completely and are never saved or uploaded.',
  },
  {
    q: 'Why isn’t the download through the Google Play Store, and is it safe?',
    a: 'You can install the official signed Android app (.apk) directly from this website with zero ads or trackers. Because every install comes directly from our verified release, it’s completely safe—and our code is open for anyone to inspect.',
  },
  {
    q: 'How do I install the app on my Android phone?',
    a: 'Tap "Download for Android", open the downloaded file from your notification shade or Files app, and allow your browser to install apps when Android asks. Once installed, you can turn that permission right back off.',
  },
  {
    q: 'Do I need to link my bank account or share passwords?',
    a: 'Never. Unlike apps that ask for net-banking logins or account aggregators, SMS Expense Tracker only reads the transaction alerts your bank already sends to your phone.',
  },
  {
    q: 'Does it work without an internet connection?',
    a: 'Core SMS tracking and viewing saved expenses work on your phone even offline, though the app is not fully offline. An internet connection is required for account sign-in and syncing or backing up your transactions online.',
  },
];

export function FaqSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section id="faq" className="section">
      <div className="container">
        <div className="section-header">
          <div className="section-eyebrow">Frequently Asked Questions</div>
          <h2 className="section-title">Everything you need to know</h2>
          <p className="section-desc">
            Quick answers about privacy, Android installation, and how your expenses stay
            organized automatically.
          </p>
        </div>

        <div className="faq-list">
          {FAQS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={item.q} className="faq-item">
                <button
                  type="button"
                  className="faq-trigger"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                >
                  <span>{item.q}</span>
                  {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </button>
                {isOpen && <div className="faq-answer">{item.a}</div>}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
