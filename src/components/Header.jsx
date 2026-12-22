import React from 'react';
import { BarChart3, Moon, PieChart, Plus, RotateCcw, Sun } from 'lucide-react';

export default function Header({
  activeTab,
  onTabChange,
  onOpenCreate,
  theme,
  onToggleTheme,
  onResetDemo,
}) {
  return (
    <header className="site-header">
      <div className="header-inner">
        <button
          type="button"
          className="brand"
          onClick={() => onTabChange('polls')}
          aria-label="PulsePoll home"
        >
          <div className="brand-mark" aria-hidden="true">
            <BarChart3 size={19} strokeWidth={2.4} />
          </div>
          <div>
            <span className="brand-name">PulsePoll</span>
            <span className="brand-sub">Live Polling Studio</span>
          </div>
        </button>

        <nav className="header-nav" aria-label="Primary">
          <button
            type="button"
            className={`nav-tab ${activeTab === 'polls' ? 'active' : ''}`}
            onClick={() => onTabChange('polls')}
          >
            <BarChart3 size={15} />
            <span>Polls</span>
          </button>
          <button
            type="button"
            className={`nav-tab ${activeTab === 'analytics' ? 'active' : ''}`}
            onClick={() => onTabChange('analytics')}
          >
            <PieChart size={15} />
            <span>Analytics</span>
          </button>
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={onResetDemo}
            title="Reset demo polls and votes"
            aria-label="Reset demo polls and votes"
          >
            <RotateCcw size={17} />
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={onToggleTheme}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={onOpenCreate}
          >
            <Plus size={16} strokeWidth={2.5} />
            <span className="btn-create-label">New Poll</span>
          </button>
        </div>
      </div>
    </header>
  );
}
