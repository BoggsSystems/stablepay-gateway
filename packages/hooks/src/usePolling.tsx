import { useEffect, useRef, useCallback } from 'react';

export interface UsePollingOptions {
  enabled?: boolean;
  onError?: (error: Error) => void;
}

export function usePolling<T>(
  intervalMs: number,
  fetcher: () => Promise<T>,
  options: UsePollingOptions = {}
): {
  start: () => void;
  stop: () => void;
  isActive: boolean;
} {
  const { enabled = true, onError } = options;
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const isActiveRef = useRef(false);

  const start = useCallback(() => {
    if (intervalRef.current || !enabled) return;

    isActiveRef.current = true;
    
    const poll = async () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      
      abortControllerRef.current = new AbortController();
      
      try {
        await fetcher();
      } catch (error) {
        if (error instanceof Error && error.name !== 'AbortError') {
          onError?.(error);
        }
      }
    };

    poll();
    intervalRef.current = setInterval(poll, intervalMs);
  }, [intervalMs, fetcher, enabled, onError]);

  const stop = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    
    isActiveRef.current = false;
  }, []);

  useEffect(() => {
    if (enabled) {
      start();
    } else {
      stop();
    }

    return stop;
  }, [enabled, start, stop]);

  useEffect(() => {
    return () => {
      stop();
    };
  }, [stop]);

  return {
    start,
    stop,
    isActive: isActiveRef.current
  };
}