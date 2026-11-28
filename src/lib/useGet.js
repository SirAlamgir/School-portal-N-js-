'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import api, { errMsg } from './api';

// Tiny stale-while-revalidate cache: pages show the last data instantly, then refresh quietly.
const cache = new Map();
export const clearCache = () => cache.clear();

export function useGet(url, { poll = 0 } = {}) {
  const [data, setData] = useState(() => cache.get(url) ?? null);
  const alive = useRef(true);

  const load = useCallback(async () => {
    try {
      const r = await api.get(url);
      cache.set(url, r.data);
      if (alive.current) setData(r.data);
      return r.data;
    } catch (e) {
      if (!cache.has(url)) toast.error(errMsg(e), { id: 'get-' + url });
    }
  }, [url]);

  useEffect(() => {
    alive.current = true;
    load();
    let t;
    if (poll) t = setInterval(() => { if (!document.hidden) load(); }, poll);
    return () => { alive.current = false; clearInterval(t); };
  }, [load, poll]);

  return [data, load];
}
