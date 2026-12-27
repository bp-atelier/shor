import type { AppSettings, Snapshot } from '../types';

const SETTINGS_KEY = 'shor_settings_v1';
const SNAPSHOTS_KEY = 'shor_snapshots_v1';

export const DEFAULT_SETTINGS: AppSettings = {
  language: 'en',
  theme: 'light',
  calibrationOffset: 0,
  alertEnabled: false,
  alertThresholdDba: 80,
  hapticsEnabled: true,
  showProFrequency: false,
};

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      language: parsed.language === 'hi' ? 'hi' : 'en',
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      calibrationOffset:
        typeof parsed.calibrationOffset === 'number' && Number.isFinite(parsed.calibrationOffset)
          ? clamp(Math.round(parsed.calibrationOffset), -20, 20)
          : DEFAULT_SETTINGS.calibrationOffset,
      alertEnabled: typeof parsed.alertEnabled === 'boolean' ? parsed.alertEnabled : DEFAULT_SETTINGS.alertEnabled,
      alertThresholdDba:
        typeof parsed.alertThresholdDba === 'number' && Number.isFinite(parsed.alertThresholdDba)
          ? clamp(Math.round(parsed.alertThresholdDba), 50, 100)
          : DEFAULT_SETTINGS.alertThresholdDba,
      hapticsEnabled: typeof parsed.hapticsEnabled === 'boolean' ? parsed.hapticsEnabled : DEFAULT_SETTINGS.hapticsEnabled,
      showProFrequency:
        typeof parsed.showProFrequency === 'boolean' ? parsed.showProFrequency : DEFAULT_SETTINGS.showProFrequency,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

export function loadSnapshots(): Snapshot[] {
  try {
    const raw = localStorage.getItem(SNAPSHOTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is Snapshot =>
        item &&
        typeof item.id === 'string' &&
        typeof item.label === 'string' &&
        typeof item.avgDba === 'number' &&
        typeof item.peakDba === 'number' &&
        typeof item.minDba === 'number' &&
        typeof item.zone === 'string' &&
        typeof item.createdAt === 'number'
    );
  } catch {
    return [];
  }
}

export function saveSnapshots(snapshots: Snapshot[]): void {
  try {
    localStorage.setItem(SNAPSHOTS_KEY, JSON.stringify(snapshots));
  } catch {
    // Ignore storage quota errors
  }
}
