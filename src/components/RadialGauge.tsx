import type { MeterStatus } from '../types';
import type { TranslationKey } from '../i18n/translations';
import { classifyZone } from '../audio/zoneClassifier';

interface RadialGaugeProps {
  dba: number | null;
  status: MeterStatus;
  t: (key: TranslationKey) => string;
}

const SIZE = 220;
const STROKE = 14;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const ARC_RATIO = 0.75; // 270-degree arc
const ARC_LENGTH = CIRCUMFERENCE * ARC_RATIO;

export function RadialGauge({ dba, status, t }: RadialGaugeProps) {
  const displayValue = dba !== null ? Math.round(dba) : null;
  const normalized = dba !== null ? Math.min(1, Math.max(0, (dba - 20) / 100)) : 0;
  const dashOffset = ARC_LENGTH * (1 - normalized);

  const zoneMeta = displayValue !== null ? classifyZone(displayValue) : null;
  const strokeColor = zoneMeta ? zoneMeta.colorVar : 'var(--zone-quiet)';

  let primaryLabel = t('idlePrompt');
  let secondaryTip = '';
  if (status === 'paused' && zoneMeta) {
    primaryLabel = t('pausedPrompt');
    secondaryTip = t(zoneMeta.labelKey);
  } else if (zoneMeta) {
    primaryLabel = t(zoneMeta.labelKey);
    secondaryTip = t(zoneMeta.tipKey);
  }

  return (
    <section className="gauge-section" aria-live="polite">
      <div className="gauge-wrapper">
        <svg className="gauge-svg" viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={t('unitBadge')}>
          <g transform={`rotate(135 ${SIZE / 2} ${SIZE / 2})`}>
            <circle
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RADIUS}
              fill="none"
              stroke="var(--gauge-track)"
              strokeWidth={STROKE}
              strokeLinecap="round"
              strokeDasharray={`${ARC_LENGTH} ${CIRCUMFERENCE}`}
            />
            <circle
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RADIUS}
              fill="none"
              stroke={strokeColor}
              strokeWidth={STROKE}
              strokeLinecap="round"
              strokeDasharray={`${ARC_LENGTH} ${CIRCUMFERENCE}`}
              strokeDashoffset={dashOffset}
              style={{
                transition: 'stroke-dashoffset 120ms ease-out, stroke 260ms ease',
              }}
            />
          </g>
        </svg>

        <div className="gauge-center">
          <div className="gauge-value tabular-nums">
            {displayValue !== null ? displayValue : '--'}
          </div>
          <span className="unit-badge">{t('unitBadge')}</span>
        </div>
      </div>

      <div className="zone-meta">
        <div
          className="zone-label"
          style={{ color: zoneMeta && status === 'listening' ? zoneMeta.colorVar : 'var(--text)' }}
        >
          {primaryLabel}
        </div>
        {secondaryTip && <div className="zone-tip">{secondaryTip}</div>}
      </div>
    </section>
  );
}
