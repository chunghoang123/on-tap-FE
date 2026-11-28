import { useEffect, useState } from 'react';
import axios from 'axios';
import api from '../api/axiosClient.js';

export function useProductSearch(params = {}) {
  const q = typeof params.q === 'string' ? params.q.trim() : '';
  const category = params.category || '';
  const status = params.status || '';
  const rawPage = Number(params.page);
  const page = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1;
  const limit = params.limit || 10;
  const reloadKey = params.reloadKey ?? 0;

  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [internalReload, setInternalReload] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get('/products', {
          params: { q, category, status, page, limit },
          signal: controller.signal,
        });
        if (!active || controller.signal.aborted) return;
        setData(res.data?.data ?? []);
        setTotal(res.data?.total ?? 0);
      } catch (err) {
        if (
          !active ||
          controller.signal.aborted ||
          axios.isCancel(err) ||
          err?.name === 'CanceledError' ||
          err?.code === 'ERR_CANCELED'
        ) {
          return;
        }
        setError(err.response?.data?.message ?? err.message ?? 'Có lỗi xảy ra');
      } finally {
        if (active && !controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      active = false;
      controller.abort();
    };
  }, [q, category, status, page, limit, reloadKey, internalReload]);

  function reload() {
    setInternalReload((k) => k + 1);
  }

  return { data, total, loading, error, reload, setData, setTotal };
}

export default useProductSearch;
