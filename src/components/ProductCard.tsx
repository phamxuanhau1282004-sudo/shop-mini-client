
import type { Product } from "../data/products";
import { formatPrice } from "../utils/format";

// Khai báo các props nhận từ component cha
type Props = {
  product: Product;

  // Hàm callback thêm sản phẩm vào giỏ hàng
  onAdd: (product: Product) => void;
};

// Nhận sản phẩm và hàm onAdd thông qua props
export default function ProductCard({ product, onAdd }: Props) {

  // Kiểm tra sản phẩm đã hết hàng chưa
  const outOfStock = product.stock <= 0;

  // Kiểm tra sản phẩm sắp hết hàng
  const lowStock = product.stock >= 1 && product.stock <= 5;

  return (
    <div className="product-card">

      {/* Hình ảnh sản phẩm */}
      <img src={product.image} alt={product.name} />

      <div className="product-body">

        {/* Danh mục sản phẩm */}
        <span className="product-category">
          {product.category}
        </span>

        {/* Tên sản phẩm */}
        <h3>{product.name}</h3>

        {/* Giá sản phẩm đã được định dạng */}
        <p className="product-price">
          {formatPrice(product.price)}
        </p>

        {/* Hiển thị trạng thái tồn kho */}
        {outOfStock ? (
          <span className="badge-out">
            Hết hàng
          </span>
        ) : lowStock ? (
          <span className="badge-low">
            Chỉ còn {product.stock} sản phẩm
          </span>
        ) : (
          <span className="badge-in">
            Còn hàng
          </span>
        )}

        {/* Nút thêm sản phẩm vào giỏ hàng */}
        <button
          className="btn"
          disabled={outOfStock}
          onClick={() => onAdd(product)}
        >
          {outOfStock ? "Hết hàng" : "Thêm vào giỏ"}
        </button>

      </div>
    </div>
  );
}
