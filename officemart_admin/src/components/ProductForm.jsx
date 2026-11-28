import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axiosClient.js';

const SKU_REGEX = /^[A-Z]{3}-\d{4}$/;

export function validateProductForm(form) {
  const nextErrors = {};

  const trimmedName = String(form.name ?? '').trim();
  if (!trimmedName) {
    nextErrors.name = 'Vui lòng nhập tên sản phẩm';
  } else if (trimmedName.length < 3 || trimmedName.length > 100) {
    nextErrors.name = 'Tên sản phẩm phải từ 3 đến 100 ký tự';
  }

  const rawSku = String(form.sku ?? '');
  if (!rawSku.trim()) {
    nextErrors.sku = 'Vui lòng nhập mã SKU';
  } else if (!SKU_REGEX.test(rawSku)) {
    nextErrors.sku = 'SKU phải đúng định dạng ABC-1234 (3 chữ in hoa, dấu gạch ngang, 4 chữ số)';
  }

  if (!form.category) {
    nextErrors.category = 'Vui lòng chọn danh mục';
  }

  const rawPrice = String(form.price ?? '').trim();
  const price = Number(rawPrice);
  if (rawPrice === '' || Number.isNaN(price) || !(price > 0)) {
    nextErrors.price = 'Giá phải là số lớn hơn 0';
  }

  const rawStock = String(form.stock ?? '').trim();
  const stock = rawStock === '' ? 0 : Number(rawStock);
  if (Number.isNaN(stock) || !Number.isInteger(stock) || stock < 0) {
    nextErrors.stock = 'Tồn kho phải là số nguyên không âm';
  }

  return nextErrors;
}

export default function ProductForm({
  initialValues,
  initialCategories,
  onSubmit,
  title,
}) {
  const navigate = useNavigate();
  const [categories, setCategories] = useState(initialCategories ?? []);
  const [form, setForm] = useState({
    name: initialValues?.name ?? '',
    sku: initialValues?.sku ?? '',
    category: initialValues?.category ?? '',
    price: initialValues?.price !== undefined ? String(initialValues.price) : '',
    stock: initialValues?.stock !== undefined ? String(initialValues.stock) : '',
    status: initialValues?.status ?? 'active',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (initialCategories && initialCategories.length > 0) return undefined;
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
  }, [initialCategories]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const formEl = e.currentTarget;
    if (submitting || formEl.dataset.submitting === 'true') return;

    const validationErrors = validateProductForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    formEl.dataset.submitting = 'true';

    try {
      const payload = {
        name: String(form.name).trim(),
        sku: String(form.sku),
        category: form.category,
        price: Number(String(form.price).trim()),
        stock: String(form.stock).trim() === '' ? 0 : Number(String(form.stock).trim()),
        status: form.status || 'active',
      };
      await onSubmit(payload);
    } catch (err) {
      const status = err.response?.status;
      const data = err.response?.data;
      if (status === 409 || data?.field === 'sku') {
        setErrors((prev) => ({
          ...prev,
          sku: data?.message ?? 'SKU đã tồn tại',
        }));
      } else if (data?.field) {
        setErrors((prev) => ({
          ...prev,
          [data.field]: data?.message ?? 'Dữ liệu không hợp lệ',
        }));
      } else {
        setErrors((prev) => ({
          ...prev,
          form: data?.message ?? 'Có lỗi xảy ra, vui lòng thử lại',
        }));
      }
    } finally {
      delete formEl.dataset.submitting;
      setSubmitting(false);
    }
  }

  const hasCurrentCategoryOption =
    !form.category || categories.some((cat) => cat.id === form.category);

  return (
    <section className="card">
      <div className="page-head">
        <h1>{title}</h1>
      </div>

      <form
        className="product-form"
        data-testid="product-form"
        onSubmit={handleSubmit}
        noValidate
      >
        <div className="form-group">
          <label htmlFor="name">Tên sản phẩm</label>
          <input
            id="name"
            name="name"
            type="text"
            value={form.name}
            onChange={handleChange}
          />
          {errors.name && (
            <p className="field-error" data-testid="field-error-name">
              {errors.name}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="sku">SKU</label>
          <input
            id="sku"
            name="sku"
            type="text"
            value={form.sku}
            onChange={handleChange}
          />
          {errors.sku && (
            <p className="field-error" data-testid="field-error-sku">
              {errors.sku}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="category">Danh mục</label>
          <select
            id="category"
            name="category"
            value={form.category}
            onChange={handleChange}
          >
            <option value="">-- Chọn danh mục --</option>
            {!hasCurrentCategoryOption && (
              <option value={form.category}>{form.category}</option>
            )}
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
          {errors.category && (
            <p className="field-error" data-testid="field-error-category">
              {errors.category}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="price">Giá</label>
          <input
            id="price"
            name="price"
            type="text"
            inputMode="numeric"
            value={form.price}
            onChange={handleChange}
          />
          {errors.price && (
            <p className="field-error" data-testid="field-error-price">
              {errors.price}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="stock">Tồn kho</label>
          <input
            id="stock"
            name="stock"
            type="text"
            inputMode="numeric"
            value={form.stock}
            onChange={handleChange}
          />
          {errors.stock && (
            <p className="field-error" data-testid="field-error-stock">
              {errors.stock}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="status">Trạng thái</label>
          <select
            id="status"
            name="status"
            value={form.status}
            onChange={handleChange}
          >
            <option value="active">Đang bán</option>
            <option value="inactive">Ngừng bán</option>
          </select>
          {errors.status && (
            <p className="field-error" data-testid="field-error-status">
              {errors.status}
            </p>
          )}
        </div>

        {errors.form && (
          <p className="field-error" data-testid="error-message">
            {errors.form}
          </p>
        )}

        <div className="form-actions">
          <button
            type="submit"
            className="btn primary"
            data-testid="submit-button"
            disabled={submitting}
          >
            Lưu
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => navigate('/products')}
            disabled={submitting}
          >
            Huỷ
          </button>
        </div>
      </form>
    </section>
  );
}
