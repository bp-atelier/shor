import { History, Info, Moon, Settings, Sun } from 'lucide-react';
import type { MeterStatus, ThemeMode } from '../types';
import type { TranslationKey } from '../i18n/translations';

interface HeaderProps {
  t: (key: TranslationKey) => string;
  theme: ThemeMode;
  status: MeterStatus;
  zoneColorVar: string;
  onToggleLanguage: () => void;
  onToggleTheme: () => void;
  onOpenHistory: () => void;
  onOpenSettings: () => void;
  onOpenAbout: () => void;
}

export function Header({
  t,
  theme,
  status,
  zoneColorVar,
  onToggleLanguage,
  onToggleTheme,
  onOpenHistory,
  onOpenSettings,
  onOpenAbout,
}: HeaderProps) {
  return (
    <header className="app-header">
      <div className="brand-group">
        <span
          className={`brand-dot${status === 'listening' ? ' listening' : ''}`}
          style={{ backgroundColor: status === 'listening' ? zoneColorVar : undefined }}
          aria-hidden="true"
        />
        <div className="brand-text">
          <h1 className="brand-title">{t('appName')}</h1>
          <span className="brand-subtitle">{t('appSubtitle')}</span>
        </div>
      </div>

      <div className="header-actions">
        <button
          type="button"
          className="lang-btn"
          onClick={onToggleLanguage}
          aria-label={t('toggleLanguage')}
        >
          {t('toggleLanguage')}
        </button>

        <button
          type="button"
          className="icon-btn"
          onClick={onToggleTheme}
          aria-label={theme === 'light' ? t('darkMode') : t('lightMode')}
          title={theme === 'light' ? t('darkMode') : t('lightMode')}
        >
          {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
        </button>

        <button
          type="button"
          className="icon-btn"
          onClick={onOpenHistory}
          aria-label={t('historyTitle')}
          title={t('historyTitle')}
        >
          <History size={17} />
        </button>

        <button
          type="button"
          className="icon-btn"
          onClick={onOpenSettings}
          aria-label={t('settingsTitle')}
          title={t('settingsTitle')}
        >
          <Settings size={17} />
        </button>

        <button
          type="button"
          className="icon-btn"
          onClick={onOpenAbout}
          aria-label={t('aboutTitle')}
          title={t('aboutTitle')}
        >
          <Info size={17} />
        </button>
      </div>
    </header>
  );
}
