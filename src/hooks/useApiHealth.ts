import { useCallback, useEffect, useState } from 'react';
import {
  extractApiErrorMessage,
  healthService,
  type HealthStatusData,
} from '../services/api';

export interface UseApiHealthResult {
  data: HealthStatusData | null;
  message: string | null;
  loading: boolean;
  error: string | null;
  lastVerifiedAt: string | null;
  refresh: () => Promise<void>;
}

export function useApiHealth(): UseApiHealthResult {
  const [data, setData] = useState<HealthStatusData | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [lastVerifiedAt, setLastVerifiedAt] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const envelope = await healthService.getStatus();
      setData(envelope.data);
      setMessage(envelope.message);
      setLastVerifiedAt(envelope.timestamp);
    } catch (err) {
      setError(extractApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return {
    data,
    message,
    loading,
    error,
    lastVerifiedAt,
    refresh,
  };
}
