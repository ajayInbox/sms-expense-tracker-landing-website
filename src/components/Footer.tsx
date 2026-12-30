import { WalletCards } from 'lucide-react';
import { appConfig } from '../config/appConfig';

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="brand" style={{ fontSize: '1rem' }}>
          <span
            className="brand-icon"
            style={{ width: 28, height: 28, borderRadius: 8 }}
            aria-hidden="true"
          >
            <WalletCards size={15} />
          </span>
          <span>{appConfig.appName}</span>
          <span style={{ color: 'var(--text-muted)', fontWeight: 400, fontSize: '0.85rem' }}>
            — Automatic, private expense tracking
          </span>
        </div>

        <div className="footer-links">
          <a href="#features">Why it works</a>
          <a href="#how-it-works">How it works</a>
          <a href="#download">Download</a>
          <a href="#faq">FAQ</a>
        </div>
      </div>
    </footer>
  );
}
