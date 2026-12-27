import type { TranslationKey } from '../i18n/translations';

interface StatsStripProps {
  minDba: number | null;
  avgDba: number | null;
  peakDba: number | null;
  t: (key: TranslationKey) => string;
}

export function StatsStrip({ minDba, avgDba, peakDba, t }: StatsStripProps) {
  return (
    <div className="stats-strip">
      <div className="stat-box">
        <div className="stat-label">{t('statMin')}</div>
        <div className="stat-value tabular-nums">{minDba !== null ? Math.round(minDba) : '--'}</div>
      </div>
      <div className="stat-box">
        <div className="stat-label">{t('statAvg')}</div>
        <div className="stat-value tabular-nums">{avgDba !== null ? Math.round(avgDba) : '--'}</div>
      </div>
      <div className="stat-box">
        <div className="stat-label">{t('statPeak')}</div>
        <div className="stat-value tabular-nums">{peakDba !== null ? Math.round(peakDba) : '--'}</div>
      </div>
    </div>
  );
}
