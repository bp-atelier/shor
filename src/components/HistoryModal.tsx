import { useState } from 'react';
import { Trash2, X } from 'lucide-react';
import type { NoiseReading, Snapshot } from '../types';
import type { TranslationKey } from '../i18n/translations';
import { getZoneColorVar } from '../audio/zoneClassifier';

interface HistoryModalProps {
  open: boolean;
  mode: 'list' | 'save';
  pendingReading: NoiseReading | null;
  snapshots: Snapshot[];
  t: (key: TranslationKey) => string;
  onSave: (label: string) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
  onClose: () => void;
}

export function HistoryModal({
  open,
  mode,
  pendingReading,
  snapshots,
  t,
  onSave,
  onDelete,
  onClearAll,
  onClose,
}: HistoryModalProps) {
  const [label, setLabel] = useState('');

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(label.trim());
    setLabel('');
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label={t('historyTitle')}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{mode === 'save' ? t('btnSave') : t('historyTitle')}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label={t('close')}>
            <X size={18} />
          </button>
        </div>

        {mode === 'save' && pendingReading && (
          <form onSubmit={handleSubmit} className="field-group">
            <div className="field-row">
              <span className="field-label">{t('statAvg')}: {Math.round(pendingReading.avgDba)} dBA</span>
              <span className="field-hint tabular-nums">
                {t('statMin')} {Math.round(pendingReading.minDba)} · {t('statPeak')} {Math.round(pendingReading.peakDba)}
              </span>
            </div>
            <input
              type="text"
              className="text-input"
              maxLength={48}
              placeholder={t('snapshotPlaceholder')}
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              autoFocus
            />
            <div className="secondary-row" style={{ marginTop: 4 }}>
              <button type="button" className="secondary-btn" onClick={onClose}>
                {t('snapshotCancel')}
              </button>
              <button type="submit" className="secondary-btn" style={{ background: 'var(--zone-quiet)', color: '#fff' }}>
                {t('snapshotSaveConfirm')}
              </button>
            </div>
          </form>
        )}

        {snapshots.length === 0 ? (
          <p className="empty-state">{t('historyEmpty')}</p>
        ) : (
          <>
            <div className="snapshot-list">
              {snapshots.map((snap) => (
                <div key={snap.id} className="snapshot-item">
                  <div className="snapshot-info">
                    <div className="snapshot-name">{snap.label || t('appName')}</div>
                    <div className="snapshot-meta tabular-nums">
                      {t('statMin')} {Math.round(snap.minDba)} · {t('statPeak')} {Math.round(snap.peakDba)} ·{' '}
                      {new Date(snap.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                  <div className="snapshot-dba tabular-nums" style={{ color: getZoneColorVar(snap.zone) }}>
                    {Math.round(snap.avgDba)}
                  </div>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => onDelete(snap.id)}
                    aria-label={t('deleteItem')}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>

            <div className="field-row" style={{ justifyContent: 'flex-end' }}>
              <button type="button" className="danger-link" onClick={onClearAll}>
                {t('deleteAll')}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
