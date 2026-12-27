export type Language = 'en' | 'hi';
export type ThemeMode = 'light' | 'dark';
export type NoiseZone = 'quiet' | 'moderate' | 'loud' | 'harmful';
export type MeterStatus = 'idle' | 'listening' | 'paused' | 'error';

export interface NoiseReading {
  currentDba: number;      // Smoothed dBA value (clamped 20..120)
  rawDba: number;          // Unsmoothed instantaneous reading
  minDba: number;
  avgDba: number;
  peakDba: number;
  zone: NoiseZone;
  timestamp: number;
}

export interface Snapshot {
  id: string;
  label: string;           // Optional short label, e.g., "Ceiling fan"
  avgDba: number;
  peakDba: number;
  minDba: number;
  zone: NoiseZone;
  createdAt: number;       // Unix timestamp ms
}

export interface AppSettings {
  language: Language;
  theme: ThemeMode;
  calibrationOffset: number;   // -20 to +20 dB (default: 0)
  alertEnabled: boolean;       // Default: false
  alertThresholdDba: number;   // 50 to 100 dB (default: 80)
  hapticsEnabled: boolean;     // Default: true
  showProFrequency: boolean;   // Hidden by default; toggles mini FFT bar view
}
