import { useEffect, useRef } from 'react';

interface WakeLockSentinelLike {
  released: boolean;
  release: () => Promise<void>;
}

export function useWakeLock(active: boolean) {
  const sentinelRef = useRef<WakeLockSentinelLike | null>(null);

  useEffect(() => {
    let cancelled = false;

    const releaseLock = async () => {
      const lock = sentinelRef.current;
      sentinelRef.current = null;
      if (lock && !lock.released) {
        try {
          await lock.release();
        } catch {
          // Ignore release errors
        }
      }
    };

    const requestLock = async () => {
      const nav = navigator as Navigator & {
        wakeLock?: { request: (type: 'screen') => Promise<WakeLockSentinelLike> };
      };
      if (!nav.wakeLock || cancelled) return;
      try {
        const sentinel = await nav.wakeLock.request('screen');
        if (cancelled) {
          await sentinel.release();
        } else {
          sentinelRef.current = sentinel;
        }
      } catch {
        // Wake Lock may be rejected due to low battery or browser policy
      }
    };

    if (active) {
      void requestLock();
    } else {
      void releaseLock();
    }

    const handleVisibility = () => {
      if (document.visibilityState === 'visible' && active) {
        void requestLock();
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', handleVisibility);
      void releaseLock();
    };
  }, [active]);
}
