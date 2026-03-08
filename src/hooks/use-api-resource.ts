"use client";

import { useCallback, useEffect, useState } from "react";

import { fetchJson } from "@/lib/fetcher";

interface ResourceState<T> {
  data: T | null;
  isLoading: boolean;
  error: string | null;
}

export function useApiResource<T>(url: string) {
  const [state, setState] = useState<ResourceState<T>>({
    data: null,
    isLoading: true,
    error: null,
  });

  const loadResource = useCallback(async () => {
    try {
      setState((current) => ({ ...current, isLoading: true, error: null }));
      const payload = await fetchJson<T>(url);
      setState({
        data: payload,
        isLoading: false,
        error: null,
      });
    } catch (error) {
      setState((current) => ({
        ...current,
        isLoading: false,
        error: error instanceof Error ? error.message : "データの取得に失敗しました。",
      }));
    }
  }, [url]);

  useEffect(() => {
    void loadResource();
  }, [loadResource, url]);

  return {
    ...state,
    refetch: () => loadResource(),
    setData: (updater: (current: T | null) => T | null) => {
      setState((current) => ({
        ...current,
        data: updater(current.data),
      }));
    },
  };
}
