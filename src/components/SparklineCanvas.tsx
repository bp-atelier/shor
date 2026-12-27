import { useEffect, useRef, type MutableRefObject } from 'react';
import type { HistoryPoint } from '../hooks/useNoiseMeter';
import type { MeterStatus, ThemeMode } from '../types';

interface SparklineCanvasProps {
  historyRef: MutableRefObject<HistoryPoint[]>;
  status: MeterStatus;
  theme: ThemeMode;
  showProFrequency: boolean;
  getFrequencyData: () => Uint8Array<ArrayBuffer> | null;
}

function getZoneColorHex(dba: number, isDark: boolean): string {
  if (dba < 45) return isDark ? '#49C59A' : '#2E9B76';
  if (dba < 70) return isDark ? '#5CA8CC' : '#3B82A6';
  if (dba < 85) return isDark ? '#F0AE52' : '#E09132';
  return isDark ? '#F06A76' : '#D9535F';
}

export function SparklineCanvas({
  historyRef,
  status,
  theme,
  showProFrequency,
  getFrequencyData,
}: SparklineCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let rafId = 0;

    const render = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = window.devicePixelRatio || 1;
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const isDark = theme === 'dark';

      // Subtle reference lines at 45, 70, 85 dBA
      const guideColor = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(30,36,48,0.06)';
      ctx.strokeStyle = guideColor;
      ctx.lineWidth = 1;
      [45, 70, 85].forEach((refDb) => {
        const norm = (refDb - 20) / 100;
        const y = height - norm * height;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      });

      if (showProFrequency && status === 'listening') {
        const freq = getFrequencyData();
        if (freq && freq.length > 0) {
          const barCount = 48;
          const barGap = 2;
          const barWidth = Math.max(2, (width - barGap * (barCount - 1)) / barCount);
          const binsPerBar = Math.max(1, Math.floor((freq.length * 0.45) / barCount));

          for (let i = 0; i < barCount; i++) {
            let sum = 0;
            const start = i * binsPerBar;
            for (let j = 0; j < binsPerBar; j++) {
              sum += freq[start + j] ?? 0;
            }
            const avg = sum / binsPerBar / 255;
            const barH = Math.max(3, avg * height);
            const x = i * (barWidth + barGap);
            const y = height - barH;

            ctx.fillStyle = getZoneColorHex(20 + avg * 100, isDark);
            ctx.beginPath();
            ctx.roundRect(x, y, barWidth, barH, 2);
            ctx.fill();
          }
        }
      } else {
        const points = historyRef.current;
        if (points.length > 0) {
          const barCount = 60;
          const barGap = 2;
          const barWidth = Math.max(2, (width - barGap * (barCount - 1)) / barCount);
          const step = Math.max(1, points.length / barCount);
          const visible = points.slice(-barCount);

          const offset = barCount - visible.length;
          for (let i = 0; i < visible.length; i++) {
            const pt = visible[i];
            const norm = Math.min(1, Math.max(0.04, (pt.dba - 20) / 100));
            const barH = Math.max(4, norm * (height - 4));
            const x = (offset + i) * (barWidth + barGap);
            const y = height - barH;

            ctx.fillStyle = getZoneColorHex(pt.dba, isDark);
            ctx.beginPath();
            ctx.roundRect(x, y, barWidth, barH, 2);
            ctx.fill();
          }
          void step;
        }
      }

      if (status === 'listening') {
        rafId = requestAnimationFrame(render);
      }
    };

    render();
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [historyRef, status, theme, showProFrequency, getFrequencyData]);

  return (
    <div className="sparkline-container" aria-hidden="true">
      <canvas ref={canvasRef} className="sparkline-canvas" />
    </div>
  );
}
