import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

const FAQS = [
  {
    q: 'How does the website always give me the latest mobile app?',
    a: 'Every time you open this page, it queries the GitHub Releases API for the latest published tag in the mobile repository and surfaces the exact APK package, file size, release notes, and SHA-256 checksum directly from GitHub.',
  },
  {
    q: 'How do I install an APK downloaded from GitHub on Android?',
    a: 'Tap Download Latest APK, open the downloaded .apk file from your browser or Files app, and if prompted, enable "Allow from this source" for your browser. Once installed, you can turn that toggle right back off.',
  },
  {
    q: 'Does the app read my personal messages or OTPs?',
    a: 'No. The parser checks sender headers and transaction keywords locally on your device, discarding personal conversations and OTP messages without storing or transmitting them.',
  },
  {
    q: 'How can I verify that the APK hasn’t been tampered with?',
    a: 'Each GitHub release asset displays its SHA-256 digest (when provided by GitHub Releases). You can compare the checksum shown in the Download Center against the downloaded file on your device or computer.',
  },
];

export function FaqSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section id="faq" className="section">
      <div className="container">
        <div className="section-header">
          <div className="section-eyebrow">Questions & Install Help</div>
          <h2 className="section-title">Safe sideloading & privacy answers</h2>
          <p className="section-desc">
            Everything you need to know about downloading releases directly from GitHub and running
            the tracker on Android.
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
