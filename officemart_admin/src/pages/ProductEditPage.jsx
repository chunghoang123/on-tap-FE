import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axiosClient.js';
import ProductForm from '../components/ProductForm.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function ProductEditPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [product, setProduct] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setNotFound(false);
    setError(null);

    Promise.all([
      api.get(`/products/${id}`),
      api.get('/categories').catch(() => ({ data: [] })),
    ])
      .then(([prodRes, catRes]) => {
        if (!ignore) {
          setProduct(prodRes.data);
          if (Array.isArray(catRes.data)) {
            setCategories(catRes.data);
          }
        }
      })
      .catch((err) => {
        if (!ignore) {
          if (err.response?.status === 404) {
            setNotFound(true);
          } else {
            setError(err.response?.data?.message ?? 'Không tìm thấy sản phẩm');
          }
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
  }, [id]);

  async function handleUpdate(payload) {
    await api.put(`/products/${id}`, payload);
    showToast('Đã cập nhật sản phẩm');
    navigate('/products');
  }

  if (loading) {
    return (
      <section className="card">
        <p data-testid="loading">Đang tải…</p>
      </section>
    );
  }

  if (notFound || error || !product) {
    return (
      <section className="card">
        <p data-testid="error-message" className="field-error">
          {notFound ? 'Không tìm thấy sản phẩm' : error || 'Không tìm thấy sản phẩm'}
        </p>
      </section>
    );
  }

  return (
    <ProductForm
      title={`Sửa sản phẩm #${id}`}
      initialValues={product}
      initialCategories={categories}
      onSubmit={handleUpdate}
    />
  );
}
