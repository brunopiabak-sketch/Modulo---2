import { useCallback, useEffect, useState } from 'react';

export function useApi(fetcher, deps) {
  const [state, setState] = useState({ status: 'loading', data: undefined, error: null });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState((prev) => ({ ...prev, status: 'loading', error: null }));

    fetcher(controller.signal).then(
      (data) => {
        if (!controller.signal.aborted) setState({ status: 'success', data, error: null });
      },
      (error) => {
        if (!controller.signal.aborted) setState({ status: 'error', data: undefined, error });
      },
    );

    return () => controller.abort();
  }, [...deps, reloadKey]);

  const reload = useCallback(() => setReloadKey((key) => key + 1), []);

  const setData = useCallback(
    (updater) =>
      setState((prev) => ({
        ...prev,
        data: typeof updater === 'function' ? updater(prev.data) : updater,
      })),
    [],
  );

  return { ...state, reload, setData };
}
