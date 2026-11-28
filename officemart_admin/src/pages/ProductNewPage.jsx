import { useNavigate } from 'react-router-dom';
import api from '../api/axiosClient.js';
import ProductForm from '../components/ProductForm.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function ProductNewPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  async function handleCreate(payload) {
    await api.post('/products', payload);
    showToast('Đã thêm sản phẩm');
    navigate('/products');
  }

  return <ProductForm title="Thêm sản phẩm" onSubmit={handleCreate} />;
}
