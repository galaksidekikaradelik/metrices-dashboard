import { useState, useEffect, useRef } from "react";
import { fetchMetric } from "../services/mockApi";

const cache = new Map();
const CACHE_TTL = 5 * 60 * 1000; // 5 dəqiqə

function getCached(metricId) {
  const entry = cache.get(metricId);
  if (!entry) return null;
  if (Date.now() - entry.timestamp > CACHE_TTL) {
    cache.delete(metricId);
    return null;
  }
  return entry.data;
}

function setCached(metricId, data) {
  cache.set(metricId, { data, timestamp: Date.now() });
}

export function useMetricData(metricId) {
  const [state, setState] = useState(() => {
    const cached = getCached(metricId);
    if (cached) return { ...cached, loading: false, error: null };
    return { value: null, trend: null, loading: true, error: null };
  });

  const retryCountRef = useRef(0);
  const MAX_RETRIES = 2;

  useEffect(() => {
    const cached = getCached(metricId);
    if (cached) {
      const timer = setTimeout(() => {
        setState({ ...cached, loading: false, error: null });
      }, 0);
      return () => clearTimeout(timer);
    }

    let cancelled = false;
    retryCountRef.current = 0;

    async function load() {
      setState((prev) => ({ ...prev, loading: true, error: null }));

      while (retryCountRef.current <= MAX_RETRIES) {
        try {
          const data = await fetchMetric(metricId);
          if (!cancelled) {
            setCached(metricId, { value: data.value, trend: data.trend });
            setState({ value: data.value, trend: data.trend, loading: false, error: null });
          }
          return;
        } catch (err) {
          retryCountRef.current += 1;
          if (retryCountRef.current > MAX_RETRIES) {
            if (!cancelled) {
              setState({ value: null, trend: null, loading: false, error: err.message });
            }
            return;
          }
        }
      }
    }

    load();
    return () => { cancelled = true; };
  }, [metricId]);

  return state;
}