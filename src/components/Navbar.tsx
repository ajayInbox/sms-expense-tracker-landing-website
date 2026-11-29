import { Download, Github, WalletCards } from 'lucide-react';
import { appConfig, isPlaceholderRepo } from '../config/appConfig';

interface NavbarProps {
  latestVersion?: string;
  repo: string;
}

export function Navbar({ latestVersion, repo }: NavbarProps) {
  const githubUrl = isPlaceholderRepo(repo)
    ? 'https://github.com'
    : `https://github.com/${repo}`;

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
          <a href="#features">Features</a>
          <a href="#how-it-works">How it works</a>
          <a href="#download">Download</a>
          <a href="#faq">FAQ</a>
        </nav>

        <div className="nav-actions">
          <a
            href={githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-secondary btn-sm"
          >
            <Github size={16} />
            <span>GitHub</span>
          </a>
          <a href="#download" className="btn btn-primary btn-sm">
            <Download size={16} />
            <span>{latestVersion ? `Get ${latestVersion}` : 'Download App'}</span>
          </a>
        </div>
      </div>
    </header>
  );
}
