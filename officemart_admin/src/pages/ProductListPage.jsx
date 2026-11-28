import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axiosClient.js';
import ProductTable from '../components/ProductTable.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function ProductListPage() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [deleting, setDeleting] = useState(null);
  const [deletingBusy, setDeletingBusy] = useState(false);

  const navigate = useNavigate();
  const { showToast } = useToast();

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError(null);
    api
      .get('/products', { params: { page: 1, limit: 10 } })
      .then((res) => {
        if (!ignore) {
          setData(res.data?.data ?? []);
        }
      })
      .catch((err) => {
        if (!ignore) {
          setError(err.response?.data?.message ?? err.message ?? 'Có lỗi xảy ra');
        }
      })
      .finally(() => {
        if (!ignore) {
          setLoading(false);
        }
      });
    return () => {
      ignore = true;
    };
  }, [reloadKey]);

  async function handleConfirmDelete() {
    if (!deleting || deletingBusy) return;
    setDeletingBusy(true);
    try {
      await api.delete(`/products/${deleting.id}`);
      const deletedId = deleting.id;
      setDeleting(null);
      setData((prev) => prev.filter((p) => p.id !== deletedId));
      showToast('Đã xoá sản phẩm');
    } catch (err) {
      setError(err.response?.data?.message ?? 'Xoá thất bại');
      setDeleting(null);
    } finally {
      setDeletingBusy(false);
    }
  }

  return (
    <section className="card">
      <div className="page-head">
        <h1>Sản phẩm</h1>
        <button
          type="button"
          data-testid="add-button"
          className="btn primary"
          onClick={() => navigate('/products/new')}
        >
          Thêm sản phẩm
        </button>
      </div>

      {loading && <p data-testid="loading">Đang tải…</p>}

      {!loading && error && (
        <div>
          <p data-testid="error-message" className="field-error">
            {error}
          </p>
          <button
            type="button"
            data-testid="retry-button"
            className="btn"
            onClick={() => setReloadKey((k) => k + 1)}
          >
            Thử lại
          </button>
        </div>
      )}

      {!loading && !error && data.length === 0 && (
        <p data-testid="empty-state">Không có sản phẩm nào.</p>
      )}

      {!loading && !error && data.length > 0 && (
        <ProductTable products={data} onDelete={setDeleting} />
      )}

      {deleting && (
        <ConfirmDialog
          message={`Bạn có chắc muốn xoá sản phẩm "${deleting.name}"?`}
          busy={deletingBusy}
          onCancel={() => setDeleting(null)}
          onConfirm={handleConfirmDelete}
        />
      )}
    </section>
  );
}
