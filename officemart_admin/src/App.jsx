import { Route, Routes, Navigate } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext.jsx';
import Layout from './components/Layout.jsx';
import ProductListPage from './pages/ProductListPage.jsx';
import ProductNewPage from './pages/ProductNewPage.jsx';
import ProductEditPage from './pages/ProductEditPage.jsx';

export default function App() {
  return (
    <ToastProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Navigate to="/products" replace />} />
          <Route path="products" element={<ProductListPage />} />
          <Route path="products/new" element={<ProductNewPage />} />
          <Route path="products/:id/edit" element={<ProductEditPage />} />
          <Route path="*" element={<p>Không tìm thấy trang</p>} />
        </Route>
      </Routes>
    </ToastProvider>
  );
}
