import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api/axiosClient.js';
import ProductTable from '../components/ProductTable.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { useToast } from '../context/ToastContext.jsx';
import useProductSearch from '../hooks/useProductSearch.js';
import { categoryNames } from '../data/sample.js';

const DEFAULT_CATEGORIES = Object.entries(categoryNames).map(([id, name]) => ({
  id,
  name,
}));

function buildSearchParams({ q, category, status, page }) {
  const next = {};
  const trimmedQ = typeof q === 'string' ? q.trim() : '';
  if (trimmedQ) next.q = trimmedQ;
  if (category) next.category = category;
  if (status) next.status = status;
  next.page = String(page || 1);
  return next;
}

export default function ProductListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const rawQ = searchParams.get('q') ?? '';
  const urlQ = rawQ.trim();
  const urlCategory = searchParams.get('category') ?? '';
  const urlStatus = searchParams.get('status') ?? '';
  const rawPageParam = searchParams.get('page');
  const parsedPage = Number(rawPageParam ?? '1');
  const isPageParamValid =
    rawPageParam === null ||
    (rawPageParam.trim() !== '' &&
      Number.isInteger(parsedPage) &&
      parsedPage >= 1);
  const currentPage = isPageParamValid ? parsedPage : 1;

  const [searchInput, setSearchInput] = useState(rawQ);
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [deleting, setDeleting] = useState(null);
  const [deletingBusy, setDeletingBusy] = useState(false);

  const { data, total, loading, error, reload, setData, setTotal } =
    useProductSearch({
      q: urlQ,
      category: urlCategory,
      status: urlStatus,
      page: currentPage,
      limit: 10,
    });

  const totalPages = Math.max(1, Math.ceil(total / 10));

  // Đồng bộ ô input khi URL thay đổi (Back/Forward hoặc mở trực tiếp URL)
  useEffect(() => {
    setSearchInput((prev) => (prev.trim() === urlQ ? prev : rawQ));
  }, [urlQ, rawQ]);

  // Xử lý trường hợp biên: page trên URL không hợp lệ (ví dụ page=-3, page=0, page=abc)
  useEffect(() => {
    if (!isPageParamValid) {
      setSearchParams(
        buildSearchParams({
          q: urlQ,
          category: urlCategory,
          status: urlStatus,
          page: 1,
        }),
        { replace: true },
      );
    }
  }, [isPageParamValid, urlQ, urlCategory, urlStatus, setSearchParams]);

  // Xử lý trường hợp biên: page trên URL lớn hơn tổng số trang (ví dụ page=999)
  useEffect(() => {
    if (!loading && !error && total > 0 && currentPage > totalPages) {
      setSearchParams(
        buildSearchParams({
          q: urlQ,
          category: urlCategory,
          status: urlStatus,
          page: totalPages,
        }),
        { replace: true },
      );
    }
  }, [
    loading,
    error,
    total,
    currentPage,
    totalPages,
    urlQ,
    urlCategory,
    urlStatus,
    setSearchParams,
  ]);

  // Debounce 400 ms cho ô tìm kiếm
  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === urlQ) return undefined;

    const timerId = setTimeout(() => {
      setSearchParams(
        buildSearchParams({
          q: trimmed,
          category: urlCategory,
          status: urlStatus,
          page: 1,
        }),
      );
    }, 400);

    return () => clearTimeout(timerId);
  }, [searchInput, urlQ, urlCategory, urlStatus, setSearchParams]);

  // Tải danh sách danh mục từ API
  useEffect(() => {
    let ignore = false;
    api
      .get('/categories')
      .then((res) => {
        if (!ignore && Array.isArray(res.data)) {
          setCategories(res.data);
        }
      })
      .catch(() => {});
    return () => {
      ignore = true;
    };
  }, []);

  function handleCategoryChange(e) {
    const nextCategory = e.target.value;
    setSearchParams(
      buildSearchParams({
        q: searchInput.trim(),
        category: nextCategory,
        status: urlStatus,
        page: 1,
      }),
    );
  }

  function handleStatusChange(e) {
    const nextStatus = e.target.value;
    setSearchParams(
      buildSearchParams({
        q: searchInput.trim(),
        category: urlCategory,
        status: nextStatus,
        page: 1,
      }),
    );
  }

  function handlePageChange(nextPage) {
    if (nextPage < 1 || nextPage > totalPages || nextPage === currentPage) return;
    setSearchParams(
      buildSearchParams({
        q: urlQ,
        category: urlCategory,
        status: urlStatus,
        page: nextPage,
      }),
    );
  }

  async function handleConfirmDelete() {
    if (!deleting || deletingBusy) return;
    setDeletingBusy(true);
    try {
      await api.delete(`/products/${deleting.id}`);
      const deletedId = deleting.id;
      setDeleting(null);
      setData((prev) => prev.filter((p) => p.id !== deletedId));
      setTotal((prev) => Math.max(0, prev - 1));
      showToast('Đã xoá sản phẩm');
    } catch (err) {
      showToast(err.response?.data?.message ?? 'Xoá thất bại');
      setDeleting(null);
    } finally {
      setDeletingBusy(false);
    }
  }

  const categoriesMap = categories.reduce((acc, cat) => {
    acc[cat.id] = cat.name;
    return acc;
  }, {});

  const hasCurrentCategoryOption =
    !urlCategory || categories.some((c) => c.id === urlCategory);

  const isClampingPage = !loading && !error && total > 0 && currentPage > totalPages;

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

      <div className="toolbar">
        <input
          type="text"
          data-testid="search-input"
          placeholder="Tìm theo tên hoặc SKU..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          aria-label="Tìm kiếm sản phẩm"
        />

        <select
          data-testid="category-filter"
          value={urlCategory}
          onChange={handleCategoryChange}
          aria-label="Lọc theo danh mục"
        >
          <option value="">Tất cả</option>
          {!hasCurrentCategoryOption && (
            <option value={urlCategory}>{urlCategory}</option>
          )}
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>

        <select
          data-testid="status-filter"
          value={urlStatus}
          onChange={handleStatusChange}
          aria-label="Lọc theo trạng thái"
        >
          <option value="">Tất cả</option>
          <option value="active">Đang bán</option>
          <option value="inactive">Ngừng bán</option>
        </select>
      </div>

      {(loading || isClampingPage) && <p data-testid="loading">Đang tải…</p>}

      {!loading && !isClampingPage && error && (
        <div>
          <p data-testid="error-message" className="field-error">
            {error}
          </p>
          <button
            type="button"
            data-testid="retry-button"
            className="btn"
            onClick={reload}
          >
            Thử lại
          </button>
        </div>
      )}

      {!loading && !isClampingPage && !error && data.length === 0 && (
        <p data-testid="empty-state">Không có sản phẩm nào.</p>
      )}

      {!loading && !isClampingPage && !error && data.length > 0 && (
        <>
          <ProductTable
            products={data}
            onDelete={setDeleting}
            categoriesMap={categoriesMap}
          />

          <div className="pagination" data-testid="pagination">
            <button
              type="button"
              className="btn"
              data-testid="page-prev"
              disabled={currentPage <= 1}
              onClick={() => handlePageChange(currentPage - 1)}
            >
              Trước
            </button>
            <span data-testid="page-current">{`${currentPage} / ${totalPages}`}</span>
            <button
              type="button"
              className="btn"
              data-testid="page-next"
              disabled={currentPage >= totalPages}
              onClick={() => handlePageChange(currentPage + 1)}
            >
              Sau
            </button>
          </div>
        </>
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
