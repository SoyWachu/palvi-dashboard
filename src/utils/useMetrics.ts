import { useState, useEffect } from 'react';
import type { MetricsFile } from '../types';

interface UseMetricsResult {
  data: MetricsFile | null;
  loading: boolean;
  error: string | null;
}

export function useMetrics(url = '/metrics.json'): UseMetricsResult {
  const [data, setData] = useState<MetricsFile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(url)
      .then(r => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((json: MetricsFile) => {
        setData(json);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, [url]);

  return { data, loading, error };
}
