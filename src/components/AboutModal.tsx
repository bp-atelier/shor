import { ShieldCheck, X } from 'lucide-react';
import type { TranslationKey } from '../i18n/translations';

interface AboutModalProps {
  open: boolean;
  t: (key: TranslationKey) => string;
  onClose: () => void;
}

export function AboutModal({ open, t, onClose }: AboutModalProps) {
  if (!open) return null;

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label={t('aboutTitle')}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{t('aboutTitle')}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label={t('close')}>
            <X size={18} />
          </button>
        </div>

        <div className="about-badge">
          <ShieldCheck size={14} />
          <span>{t('offlineReady')}</span>
        </div>

        <div className="field-group">
          <p className="field-hint" style={{ color: 'var(--text)' }}>
            {t('privacyNote')}
          </p>
        </div>

        <div className="field-group">
          <h3 className="field-label">{t('accuracyTitle')}</h3>
          <p className="field-hint">{t('accuracyBody')}</p>
        </div>

        <div className="field-row" style={{ paddingTop: 4 }}>
          <span className="field-hint">{t('madeBy')}</span>
          <a
            href="https://github.com/bp-atelier/shor"
            target="_blank"
            rel="noopener noreferrer"
            className="about-link"
          >
            GitHub
          </a>
        </div>
      </div>
    </div>
  );
}
