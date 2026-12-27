import { X } from 'lucide-react';
import type { AppSettings } from '../types';
import type { TranslationKey } from '../i18n/translations';

interface SettingsModalProps {
  open: boolean;
  settings: AppSettings;
  t: (key: TranslationKey) => string;
  onUpdate: (patch: Partial<AppSettings>) => void;
  onClose: () => void;
}

export function SettingsModal({ open, settings, t, onUpdate, onClose }: SettingsModalProps) {
  if (!open) return null;

  const isVibrationSupported = typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';

  const pulseFeedback = () => {
    if (!isVibrationSupported) return;
    try {
      navigator.vibrate(80);
    } catch {
      // Ignore vibration errors
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label={t('settingsTitle')}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{t('settingsTitle')}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label={t('close')}>
            <X size={18} />
          </button>
        </div>

        <div className="field-group">
          <div className="field-row">
            <label className="field-label" htmlFor="calibration-range">
              {t('calibrationTitle')}
            </label>
            <span className="tabular-nums field-label">
              {settings.calibrationOffset > 0 ? `+${settings.calibrationOffset}` : settings.calibrationOffset} dB
            </span>
          </div>
          <input
            id="calibration-range"
            type="range"
            className="range-input"
            min={-20}
            max={20}
            step={1}
            value={settings.calibrationOffset}
            onChange={(e) => onUpdate({ calibrationOffset: Number(e.target.value) })}
          />
          <p className="field-hint">{t('calibrationHint')}</p>
        </div>

        <div className="field-group">
          <div className="field-row">
            <span className="field-label">{t('alertToggle')}</span>
            <button
              type="button"
              role="switch"
              aria-checked={settings.alertEnabled}
              className={`toggle-switch${settings.alertEnabled ? ' on' : ''}`}
              onClick={() => {
                const next = !settings.alertEnabled;
                onUpdate({ alertEnabled: next });
                if (next && settings.hapticsEnabled) pulseFeedback();
              }}
            >
              <span className="toggle-thumb" />
            </button>
          </div>

          <div className="field-row" style={{ marginTop: 6 }}>
            <label className="field-label" htmlFor="threshold-range">
              {t('alertThreshold')}
            </label>
            <span className="tabular-nums field-label">{settings.alertThresholdDba} dBA</span>
          </div>
          <input
            id="threshold-range"
            type="range"
            className="range-input"
            min={50}
            max={100}
            step={1}
            value={settings.alertThresholdDba}
            onChange={(e) => onUpdate({ alertThresholdDba: Number(e.target.value) })}
          />
        </div>

        <div className="field-group">
          <div className="field-row">
            <span className="field-label">{t('hapticsToggle')}</span>
            <button
              type="button"
              role="switch"
              aria-checked={settings.hapticsEnabled}
              className={`toggle-switch${settings.hapticsEnabled ? ' on' : ''}`}
              onClick={() => {
                const next = !settings.hapticsEnabled;
                onUpdate({ hapticsEnabled: next });
                if (next) pulseFeedback();
              }}
            >
              <span className="toggle-thumb" />
            </button>
          </div>
          {!isVibrationSupported && <p className="field-hint">{t('hapticsUnsupported')}</p>}
        </div>

        <div className="field-group">
          <div className="field-row">
            <span className="field-label">{t('proModeToggle')}</span>
            <button
              type="button"
              role="switch"
              aria-checked={settings.showProFrequency}
              className={`toggle-switch${settings.showProFrequency ? ' on' : ''}`}
              onClick={() => onUpdate({ showProFrequency: !settings.showProFrequency })}
            >
              <span className="toggle-thumb" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
