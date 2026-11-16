"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError } from "./types";

/**
 * Loads data from the API and keeps it in state. `reload` refetches; `setData`
 * lets a page apply the result of a save without refetching.
 */
export function useResource<T>(load: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const loader = useRef(load);
  loader.current = load;

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setData(await loader.current());
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { data, error, loading, reload, setData };
}

export function errorMessage(e: unknown) {
  if (e instanceof ApiError || e instanceof Error) return e.message;
  return "Something went wrong. Try again.";
}
