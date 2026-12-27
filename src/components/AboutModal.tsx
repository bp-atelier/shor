import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Coffee,
  Copy,
  ExternalLink,
  Heart,
  QrCode,
  ShieldCheck,
  Smartphone,
  X,
} from 'lucide-react';
import type { TranslationKey } from '../i18n/translations';

const ABOUT_CONFIG = {
  websiteUrl: 'https://bp-atelier.github.io',
  githubUrl: 'https://github.com/bp-atelier/shor',
  buyMeACoffeeUrl: 'https://buymeacoffee.com/beeshoepew',
  upiQrImage: `${import.meta.env.BASE_URL}upi-qr.png`,
  payeeName: 'Bishal Poonia',
  upiId: '7742059898@PTYES',
  paymentNote: 'Tip for Shor',
  supportedApps: 'GPay · PhonePe · Paytm · BHIM',
};

interface AboutModalProps {
  open: boolean;
  t: (key: TranslationKey) => string;
  onClose: () => void;
}

export function AboutModal({ open, t, onClose }: AboutModalProps) {
  const [view, setView] = useState<'about' | 'tip'>('about');
  const [copied, setCopied] = useState(false);
  const [qrFailed, setQrFailed] = useState(false);

  useEffect(() => {
    if (!open) {
      setView('about');
      setCopied(false);
    }
  }, [open]);

  if (!open) return null;

  const upiDeepLink = `upi://pay?pa=${encodeURIComponent(
    ABOUT_CONFIG.upiId
  )}&pn=${encodeURIComponent(ABOUT_CONFIG.payeeName)}&tn=${encodeURIComponent(
    ABOUT_CONFIG.paymentNote
  )}&cu=INR`;

  async function handleCopyUpi() {
    try {
      await navigator.clipboard.writeText(ABOUT_CONFIG.upiId);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard errors in restricted contexts
    }
  }

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={view === 'about' ? t('aboutTitle') : t('sendATip')}
    >
      <div className="modal-card about-modal-card" onClick={(e) => e.stopPropagation()}>
        {view === 'about' ? (
          <>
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

            <div className="field-group about-field">
              <p className="field-hint" style={{ color: 'var(--text)' }}>
                {t('privacyNote')}
              </p>
            </div>

            <div className="field-group about-field">
              <h3 className="field-label">{t('accuracyTitle')}</h3>
              <p className="field-hint">{t('accuracyBody')}</p>
            </div>

            <div className="about-actions">
              <a
                href={ABOUT_CONFIG.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="about-action-btn about-btn-secondary"
              >
                <span>{t('myWebsite')}</span>
                <ExternalLink size={14} strokeWidth={2} />
              </a>

              <button
                type="button"
                className="about-action-btn about-btn-primary"
                onClick={() => setView('tip')}
              >
                <Heart size={14} strokeWidth={2} />
                <span>{t('sendATip')}</span>
              </button>
            </div>

            <div className="field-row about-footer">
              <span className="field-hint">{t('madeBy')}</span>
              <a
                href={ABOUT_CONFIG.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="about-link"
              >
                GitHub
              </a>
            </div>
          </>
        ) : (
          <>
            <div className="modal-header">
              <div className="donate-header-left">
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => setView('about')}
                  aria-label={t('backToAbout')}
                >
                  <ArrowLeft size={16} />
                </button>
                <h2 className="modal-title">{t('sendATip')}</h2>
              </div>
              <button type="button" className="icon-btn" onClick={onClose} aria-label={t('close')}>
                <X size={18} />
              </button>
            </div>

            <p className="donate-intro">{t('tipIntro')}</p>

            <div className="donate-qr-card">
              {!qrFailed ? (
                <img
                  src={ABOUT_CONFIG.upiQrImage}
                  alt={`UPI QR code for ${ABOUT_CONFIG.payeeName}`}
                  className="donate-qr-image"
                  onError={() => setQrFailed(true)}
                />
              ) : (
                <div className="donate-qr-placeholder">
                  <QrCode size={40} strokeWidth={1.4} />
                  <span>{ABOUT_CONFIG.upiId}</span>
                </div>
              )}
              <span className="donate-qr-caption">{ABOUT_CONFIG.supportedApps}</span>
            </div>

            <div className="donate-details-card">
              <div className="donate-detail-row">
                <span className="donate-detail-label">{t('tipPayeeName')}</span>
                <span className="donate-detail-value">{ABOUT_CONFIG.payeeName}</span>
              </div>

              <div className="donate-detail-row">
                <span className="donate-detail-label">{t('tipUpiId')}</span>
                <div className="donate-upi-copy">
                  <span className="donate-detail-value donate-upi-id">{ABOUT_CONFIG.upiId}</span>
                  <button
                    type="button"
                    className={`donate-copy-btn${copied ? ' copied' : ''}`}
                    onClick={handleCopyUpi}
                    aria-label={t('tipCopyUpiAria')}
                  >
                    {copied ? <Check size={12} strokeWidth={2.4} /> : <Copy size={12} />}
                    <span>{copied ? t('tipCopied') : t('tipCopy')}</span>
                  </button>
                </div>
              </div>

              <div className="donate-detail-row">
                <span className="donate-detail-label">{t('tipNote')}</span>
                <span className="donate-detail-value">{t('tipPaymentNote')}</span>
              </div>
            </div>

            <div className="about-actions">
              <a href={upiDeepLink} className="about-action-btn about-btn-primary">
                <Smartphone size={14} strokeWidth={2} />
                <span>{t('tipOpenUpiApp')}</span>
              </a>

              <a
                href={ABOUT_CONFIG.buyMeACoffeeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="about-action-btn about-btn-secondary"
              >
                <Coffee size={14} strokeWidth={2} />
                <span>{t('tipBuyMeACoffee')}</span>
                <ExternalLink size={12} strokeWidth={2} />
              </a>
            </div>

            <p className="donate-thanks-note">{t('tipThanks')}</p>
          </>
        )}
      </div>
    </div>
  );
}
