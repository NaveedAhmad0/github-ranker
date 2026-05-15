import { useState, useCallback } from "react";
import { fetchRankedRepos } from "../utils/api";
import type { SearchParams, SearchResponse } from "../types";

interface State {
  data: SearchResponse | null;
  loading: boolean;
  error: string | null;
}

export function useRepoSearch() {
  const [state, setState] = useState<State>({
    data: null,
    loading: false,
    error: null,
  });

  const search = useCallback(async (params: SearchParams) => {
    setState({ data: null, loading: true, error: null });

    try {
      const data = await fetchRankedRepos(params);
      setState({ data, loading: false, error: null });
    } catch (err) {
      setState({
        data: null,
        loading: false,
        error: err instanceof Error ? err.message : "Unexpected error.",
      });
    }
  }, []);

  const reset = useCallback(() => {
    setState({ data: null, loading: false, error: null });
  }, []);

  return { ...state, search, reset };
}
