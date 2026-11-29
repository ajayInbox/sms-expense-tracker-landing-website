import { Download, WalletCards } from 'lucide-react';
import { appConfig } from '../config/appConfig';

interface NavbarProps {
  latestVersion?: string;
}

export function Navbar({ latestVersion }: NavbarProps) {
  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <a href="#" className="brand">
          <span className="brand-icon" aria-hidden="true">
            <WalletCards size={20} strokeWidth={2.3} />
          </span>
          <span>{appConfig.appName}</span>
        </a>

        <nav className="nav-links" aria-label="Primary navigation">
          <a href="#features">Why it works</a>
          <a href="#how-it-works">How it works</a>
          <a href="#download">Download</a>
          <a href="#faq">FAQ</a>
        </nav>

        <div className="nav-actions">
          <a href="#download" className="btn btn-primary btn-sm">
            <Download size={16} />
            <span>{latestVersion ? `Get App (${latestVersion})` : 'Get the App'}</span>
          </a>
        </div>
      </div>
    </header>
  );
}
