import { useNavigate } from 'react-router-dom';
import { formatPrice } from '../utils/format.js';
import { categoryNames } from '../data/sample.js';

export default function ProductRow({ product, onDelete, categoriesMap }) {
  const navigate = useNavigate();
  const { id, name, sku, category, price, stock, status } = product;
  const categoryLabel = categoriesMap?.[category] ?? categoryNames[category] ?? category;

  return (
    <tr data-testid="product-row">
      <td data-label="Tên">{name}</td>
      <td data-label="SKU">{sku}</td>
      <td data-label="Danh mục">{categoryLabel}</td>
      <td data-label="Giá">{formatPrice(price)}</td>
      <td data-label="Tồn kho">
        {stock === 0 ? <span className="out-of-stock">Hết hàng</span> : stock}
      </td>
      <td data-label="Trạng thái">
        <span data-testid="product-status" className={`badge ${status}`}>
          {status === 'active' ? 'Đang bán' : 'Ngừng bán'}
        </span>
      </td>
      <td data-label="Thao tác">
        <button
          type="button"
          className="btn"
          data-testid="edit-button"
          onClick={() => navigate(`/products/${id}/edit`)}
        >
          Sửa
        </button>
        <button
          type="button"
          className="btn danger"
          data-testid="delete-button"
          onClick={() => onDelete?.(product)}
        >
          Xoá
        </button>
      </td>
    </tr>
  );
}
