import { useCallback, useEffect, useRef, useState } from 'react';
import { AudioEngine } from '../audio/audioEngine';
import { classifyZone } from '../audio/zoneClassifier';
import type { MeterStatus, NoiseReading } from '../types';

export interface HistoryPoint {
  dba: number;
  timestamp: number;
}

const MAX_HISTORY_POINTS = 300; // ~30s at 10Hz
const UI_THROTTLE_MS = 90;      // ~11Hz numeric update
const WARMUP_MS = 250;          // Skip initial silent mic buffer frames

export type MeterErrorType = 'permission' | 'generic' | null;

export function useNoiseMeter(calibrationOffset: number) {
  const engineRef = useRef<AudioEngine | null>(null);
  const rafRef = useRef<number | null>(null);
  const calibrationRef = useRef(calibrationOffset);
  const lastUiUpdateRef = useRef(0);
  const startTimeRef = useRef(0);
  const sumRef = useRef(0);
  const countRef = useRef(0);
  const minRef = useRef(Infinity);
  const peakRef = useRef(0);

  const historyRef = useRef<HistoryPoint[]>([]);
  const liveDbaRef = useRef(0);

  const [status, setStatus] = useState<MeterStatus>('idle');
  const [errorType, setErrorType] = useState<MeterErrorType>(null);
  const [reading, setReading] = useState<NoiseReading | null>(null);

  useEffect(() => {
    calibrationRef.current = calibrationOffset;
  }, [calibrationOffset]);

  const stopLoop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const pause = useCallback(() => {
    stopLoop();
    engineRef.current?.stop();
    setStatus((prev) => (prev === 'listening' ? 'paused' : prev));
  }, [stopLoop]);

  const reset = useCallback(() => {
    stopLoop();
    engineRef.current?.stop();
    sumRef.current = 0;
    countRef.current = 0;
    minRef.current = Infinity;
    peakRef.current = 0;
    historyRef.current = [];
    liveDbaRef.current = 0;
    setReading(null);
    setErrorType(null);
    setStatus('idle');
  }, [stopLoop]);

  const startLoop = useCallback(() => {
    const tick = (now: number) => {
      const engine = engineRef.current;
      if (!engine) return;

      const sample = engine.sample(calibrationRef.current);
      if (sample) {
        liveDbaRef.current = sample.smoothedDba;

        // Ignore brief startup warm-up frames where the mic buffer may still be all zeros
        if (now - startTimeRef.current < WARMUP_MS) {
          if (sample.rawDba <= 20.1) {
            engine.resetSmoothing();
            rafRef.current = requestAnimationFrame(tick);
            return;
          }
        }

        if (now - lastUiUpdateRef.current >= UI_THROTTLE_MS) {
          lastUiUpdateRef.current = now;

          const val = sample.smoothedDba;
          sumRef.current += val;
          countRef.current += 1;
          if (val < minRef.current) minRef.current = val;
          if (val > peakRef.current) peakRef.current = val;

          const avg = sumRef.current / countRef.current;
          const zoneMeta = classifyZone(Math.round(val));
          const timestamp = Date.now();

          historyRef.current.push({ dba: val, timestamp });
          if (historyRef.current.length > MAX_HISTORY_POINTS) {
            historyRef.current.shift();
          }

          setReading({
            currentDba: val,
            rawDba: sample.rawDba,
            minDba: minRef.current === Infinity ? val : minRef.current,
            avgDba: avg,
            peakDba: peakRef.current,
            zone: zoneMeta.zone,
            timestamp,
          });
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, []);

  const start = useCallback(async () => {
    setErrorType(null);
    if (!engineRef.current) {
      engineRef.current = new AudioEngine();
    }

    try {
      await engineRef.current.start();
      setStatus('listening');
      lastUiUpdateRef.current = 0;
      startTimeRef.current = performance.now();
      startLoop();
    } catch (err) {
      engineRef.current.stop();
      setStatus('error');
      const name = err instanceof Error ? err.name : '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        setErrorType('permission');
      } else {
        setErrorType('generic');
      }
    }
  }, [startLoop]);

  const getFrequencyData = useCallback(() => {
    return engineRef.current?.getFrequencyData() ?? null;
  }, []);

  // Safe hardware release on tab hide / unmount
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        stopLoop();
        engineRef.current?.stop();
        setStatus((prev) => (prev === 'listening' ? 'paused' : prev));
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      stopLoop();
      engineRef.current?.stop();
    };
  }, [stopLoop]);

  return {
    status,
    errorType,
    reading,
    historyRef,
    liveDbaRef,
    getFrequencyData,
    start,
    pause,
    reset,
  };
}
