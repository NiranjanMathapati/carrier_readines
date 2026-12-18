import { useCallback, useEffect, useRef, useState } from 'react';
import api, { errorMessage } from '../services/api';

// Loads data from the API and lets a page reload it after changes
export default function useFetch(url) {
  const [data, setData] = useState(undefined); // undefined = still loading
  const [error, setError] = useState('');
  const latest = useRef(0);

  const reload = useCallback(() => {
    const id = ++latest.current; // ignore replies that arrive out of order
    return api.get(url)
      .then((res) => { if (id === latest.current) { setData(res.data); setError(''); } })
      .catch((err) => { if (id === latest.current) setError(errorMessage(err)); });
  }, [url]);
  useEffect(() => { setData(undefined); setError(''); reload(); }, [reload]);

  return { data, error, reload, loading: data === undefined && !error };
}
