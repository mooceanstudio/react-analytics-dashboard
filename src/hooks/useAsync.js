import { useEffect, useState } from 'react';

/**
 * useAsync
 * --------
 * Runs an async factory on mount (and when `deps` change) and exposes
 * `{ data, loading, error }`. Guards against setting state after unmount so it
 * is safe with the mock service's simulated latency or a real fetch.
 *
 * @template T
 * @param {() => Promise<T>} factory
 * @param {any[]} [deps=[]]
 * @param {T} [initial=null]
 */
export default function useAsync(factory, deps = [], initial = null) {
  const [state, setState] = useState({
    data: initial,
    loading: true,
    error: null,
  });

  useEffect(() => {
    let active = true;
    setState((prev) => ({ ...prev, loading: true, error: null }));
    Promise.resolve()
      .then(factory)
      .then((data) => {
        if (active) setState({ data, loading: false, error: null });
      })
      .catch((error) => {
        if (active) setState({ data: initial, loading: false, error });
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return state;
}
