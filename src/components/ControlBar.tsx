import { BookmarkPlus, Mic, Pause, RotateCcw } from 'lucide-react';
import type { MeterStatus } from '../types';
import type { TranslationKey } from '../i18n/translations';

interface ControlBarProps {
  status: MeterStatus;
  hasReading: boolean;
  t: (key: TranslationKey) => string;
  onStartPause: () => void;
  onReset: () => void;
  onSaveSnapshot: () => void;
}

export function ControlBar({
  status,
  hasReading,
  t,
  onStartPause,
  onReset,
  onSaveSnapshot,
}: ControlBarProps) {
  const isListening = status === 'listening';

  return (
    <div className="control-bar">
      <button
        type="button"
        className={`primary-btn${isListening ? ' is-listening' : ''}`}
        onClick={onStartPause}
      >
        {isListening ? <Pause size={18} /> : <Mic size={18} />}
        <span>{isListening ? t('btnPause') : t('btnStart')}</span>
      </button>

      <div className="secondary-row">
        <button
          type="button"
          className="secondary-btn"
          onClick={onReset}
          disabled={!hasReading && status === 'idle'}
        >
          <RotateCcw size={15} />
          <span>{t('btnReset')}</span>
        </button>

        <button
          type="button"
          className="secondary-btn"
          onClick={onSaveSnapshot}
          disabled={!hasReading}
        >
          <BookmarkPlus size={15} />
          <span>{t('btnSave')}</span>
        </button>
      </div>
    </div>
  );
}
