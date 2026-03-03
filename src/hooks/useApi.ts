import { useState, useCallback, useEffect } from 'react';

interface SyncItem {
  id: string;
  url: string;
  options?: RequestInit;
  timestamp: number;
}

export const useApi = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      processSyncQueue();
    };
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const processSyncQueue = async () => {
    const queue: SyncItem[] = JSON.parse(localStorage.getItem('sync_queue') || '[]');
    if (queue.length === 0) return;

    console.log(`Processing ${queue.length} items from sync queue...`);
    const remaining: SyncItem[] = [];

    for (const item of queue) {
      try {
        await fetch(item.url, {
          ...item.options,
          headers: {
            'Content-Type': 'application/json',
            ...item.options?.headers,
          },
        });
      } catch (err) {
        remaining.push(item);
      }
    }

    localStorage.setItem('sync_queue', JSON.stringify(remaining));
    if (remaining.length === 0) {
      window.dispatchEvent(new CustomEvent('sync_complete'));
    }
  };

  const request = useCallback(async (url: string, options?: RequestInit) => {
    setLoading(true);
    setError(null);

    // If it's a mutation (POST, PUT, DELETE) and we're offline, queue it
    const isMutation = options?.method && ['POST', 'PUT', 'DELETE'].includes(options.method);
    
    if (!navigator.onLine && isMutation) {
      const queue: SyncItem[] = JSON.parse(localStorage.getItem('sync_queue') || '[]');
      queue.push({
        id: Math.random().toString(36).substr(2, 9),
        url,
        options,
        timestamp: Date.now()
      });
      localStorage.setItem('sync_queue', JSON.stringify(queue));
      setLoading(false);
      return { synced: false, queued: true };
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options?.headers,
        },
      });
      if (!response.ok) throw new Error(await response.text());
      const data = await response.json();
      return data;
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return { request, loading, error, isOnline };
};
