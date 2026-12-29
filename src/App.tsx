import { useCallback, useEffect, useRef, useState } from 'react';
import { classifyZone } from './audio/zoneClassifier';
import { useLanguage } from './i18n/useLanguage';
import { useNoiseMeter } from './hooks/useNoiseMeter';
import { useWakeLock } from './hooks/useWakeLock';
import { loadSettings, loadSnapshots, saveSettings, saveSnapshots } from './storage/storage';
import type { AppSettings, Snapshot } from './types';
import { Header } from './components/Header';
import { PermissionBanner } from './components/PermissionBanner';
import { RadialGauge } from './components/RadialGauge';
import { StatsStrip } from './components/StatsStrip';
import { SparklineCanvas } from './components/SparklineCanvas';
import { ControlBar } from './components/ControlBar';
import { SettingsModal } from './components/SettingsModal';
import { HistoryModal } from './components/HistoryModal';
import { AboutModal } from './components/AboutModal';

const VIBRATE_COOLDOWN_MS = 3000;
const ALERT_VIBRATE_PATTERN: number[] = [200, 100, 200];

function triggerVibrate(pattern: number | number[]): void {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
  try {
    navigator.vibrate(pattern);
  } catch {
    // Ignore vibration errors on restricted devices/browsers
  }
}

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [snapshots, setSnapshots] = useState<Snapshot[]>(() => loadSnapshots());
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [historyState, setHistoryState] = useState<{ open: boolean; mode: 'list' | 'save' }>({
    open: false,
    mode: 'list',
  });

  const lastVibrateRef = useRef(0);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next);
      return next;
    });
  }, []);

  const { t, toggleLanguage } = useLanguage(settings.language, (language) => updateSettings({ language }));

  const { status, errorType, reading, historyRef, getFrequencyData, start, pause, reset } = useNoiseMeter(
    settings.calibrationOffset
  );

  useWakeLock(status === 'listening');

  // Sync theme attribute and meta theme-color
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.theme);
    document.documentElement.setAttribute('lang', settings.language);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', settings.theme === 'dark' ? '#0E1015' : '#F6F7FB');
    }
  }, [settings.theme, settings.language]);

  const isAlertActive =
    status === 'listening' &&
    settings.alertEnabled &&
    reading !== null &&
    reading.currentDba >= settings.alertThresholdDba;

  // Debounced haptic feedback when alert threshold is crossed
  useEffect(() => {
    if (!isAlertActive || !settings.hapticsEnabled) {
      lastVibrateRef.current = 0;
      return;
    }
    const now = Date.now();
    if (now - lastVibrateRef.current >= VIBRATE_COOLDOWN_MS) {
      lastVibrateRef.current = now;
      triggerVibrate(ALERT_VIBRATE_PATTERN);
    }
  }, [isAlertActive, settings.hapticsEnabled, reading?.timestamp]);

  const zoneColorVar = reading ? classifyZone(Math.round(reading.currentDba)).colorVar : 'var(--zone-quiet)';

  const handleStartPause = useCallback(() => {
    if (status === 'listening') {
      pause();
    } else {
      void start();
    }
  }, [status, pause, start]);

  const handleSaveSnapshot = useCallback(
    (label: string) => {
      if (!reading) return;
      const snap: Snapshot = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        label: label || t('appName'),
        avgDba: reading.avgDba,
        peakDba: reading.peakDba,
        minDba: reading.minDba,
        zone: reading.zone,
        createdAt: Date.now(),
      };
      setSnapshots((prev) => {
        const next = [snap, ...prev].slice(0, 100);
        saveSnapshots(next);
        return next;
      });
      setHistoryState({ open: true, mode: 'list' });
    },
    [reading, t]
  );

  const handleDeleteSnapshot = useCallback((id: string) => {
    setSnapshots((prev) => {
      const next = prev.filter((item) => item.id !== id);
      saveSnapshots(next);
      return next;
    });
  }, []);

  const handleClearAll = useCallback(() => {
    setSnapshots([]);
    saveSnapshots([]);
  }, []);

  return (
    <main className="app-shell">
      <div className={`meter-card${isAlertActive ? ' alert-pulse' : ''}`}>
        <Header
          t={t}
          theme={settings.theme}
          status={status}
          zoneColorVar={zoneColorVar}
          onToggleLanguage={toggleLanguage}
          onToggleTheme={() => updateSettings({ theme: settings.theme === 'light' ? 'dark' : 'light' })}
          onOpenHistory={() => setHistoryState({ open: true, mode: 'list' })}
          onOpenSettings={() => setSettingsOpen(true)}
          onOpenAbout={() => setAboutOpen(true)}
        />

        <PermissionBanner errorType={errorType} t={t} />

        <RadialGauge dba={reading?.currentDba ?? null} status={status} t={t} />

        <StatsStrip
          minDba={reading?.minDba ?? null}
          avgDba={reading?.avgDba ?? null}
          peakDba={reading?.peakDba ?? null}
          t={t}
        />

        <SparklineCanvas
          historyRef={historyRef}
          status={status}
          theme={settings.theme}
          showProFrequency={settings.showProFrequency}
          getFrequencyData={getFrequencyData}
        />

        <ControlBar
          status={status}
          hasReading={reading !== null}
          t={t}
          onStartPause={handleStartPause}
          onReset={reset}
          onSaveSnapshot={() => setHistoryState({ open: true, mode: 'save' })}
        />
      </div>

      <SettingsModal
        open={settingsOpen}
        settings={settings}
        t={t}
        onUpdate={updateSettings}
        onClose={() => setSettingsOpen(false)}
      />

      <HistoryModal
        open={historyState.open}
        mode={historyState.mode}
        pendingReading={reading}
        snapshots={snapshots}
        t={t}
        onSave={handleSaveSnapshot}
        onDelete={handleDeleteSnapshot}
        onClearAll={handleClearAll}
        onClose={() => setHistoryState((prev) => ({ ...prev, open: false }))}
      />

      <AboutModal open={aboutOpen} t={t} onClose={() => setAboutOpen(false)} />
    </main>
  );
}
