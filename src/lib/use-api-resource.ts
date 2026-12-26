"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { describeApiError, type ApiMeta, type ApiResult } from "@/lib/api-client";

export type ApiResourceState<T> = {
  readonly data: T | null;
  readonly meta: ApiMeta | null;
  readonly loading: boolean;
  readonly error: string | null;
  readonly reload: () => Promise<void>;
  readonly setData: (value: T | null) => void;
};

/**
 * Loads one authenticated API resource with stale-response protection and an
 * explicit retry action. Every dashboard view uses this instead of demo data.
 */
export function useApiResource<T>(
  loader: () => Promise<ApiResult<T>>,
  deps: readonly unknown[] = [],
  enabled = true,
): ApiResourceState<T> {
  const [data, setData] = useState<T | null>(null);
  const [meta, setMeta] = useState<ApiMeta | null>(null);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState<string | null>(null);
  const requestRef = useRef("");
  const loaderRef = useRef(loader);
  useEffect(() => {
    loaderRef.current = loader;
  }, [loader]);

  // Serialized dependencies keep the callback dependency list a literal array
  // for React Compiler while still reloading on query/filter changes.
  const depsKey = JSON.stringify(deps);

  const load = useCallback(async () => {
    if (!enabled) {
      setLoading(false);
      return;
    }
    const requestId = `${depsKey}:${Date.now()}:${Math.random()}`;
    requestRef.current = requestId;
    setLoading(true);
    setError(null);

    const result = await loaderRef.current();
    if (requestRef.current !== requestId) return;

    if (result.ok) {
      setData(result.data);
      setMeta(result.meta ?? null);
      setError(null);
    } else {
      setData(null);
      setMeta(null);
      setError(describeApiError(result));
    }
    setLoading(false);
  }, [enabled, depsKey]);

  useEffect(() => {
    let cancelled = false;
    void Promise.resolve().then(() => {
      if (!cancelled) void load();
    });
    return () => {
      cancelled = true;
      requestRef.current = "";
    };
  }, [load]);

  return { data, meta, loading, error, reload: load, setData };
}
