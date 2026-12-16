import { Link } from "react-router";

import type { Product } from "../data/products";
import { formatPrice } from "../utils/format";
import { useCart } from "../hooks/useCart";

// Không còn nhận callback onAdd
type Props = {
  product: Product;
};

export default function ProductCard({ product }: Props) {

  // Lấy hàm thêm sản phẩm và giỏ hàng từ Context
  const { add, items } = useCart();

  // Kiểm tra tồn kho
  const outOfStock = product.stock <= 0;

  const lowStock =
    product.stock >= 1 && product.stock <= 5;

  // Tìm số lượng sản phẩm đã có trong giỏ
  const quantityInCart =
    items.find(
      (item) => item.product.id === product.id
    )?.quantity ?? 0;

  // Kiểm tra giỏ hàng đã đạt tồn kho chưa
  const reachedLimit =
    quantityInCart >= product.stock;

  return (
    <div className="product-card">

      {/* Bấm ảnh để xem chi tiết */}
      <Link to={`/products/${product.id}`}>
        <img
          src={
            product.image ||
            "https://placehold.co/400x300?text=ShopMini"
          }
          alt={product.name}
        />
      </Link>

      <div className="product-body">

        {/* Danh mục sản phẩm */}
        <span className="product-category">
          {product.category}
        </span>

        {/* Bấm tên để xem chi tiết */}
        <Link to={`/products/${product.id}`}>
          <h3>{product.name}</h3>
        </Link>

        {/* Giá sản phẩm */}
        <p className="product-price">
          {formatPrice(product.price)}
        </p>

        {/* Giữ trạng thái tồn kho của Lab 1 */}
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

        {/* Thêm sản phẩm thông qua Context */}
        <button
          className="btn"
          disabled={outOfStock || reachedLimit}
          onClick={() => add(product)}
        >
          {outOfStock
            ? "Hết hàng"
            : reachedLimit
              ? "Đã đạt tồn kho"
              : "Thêm vào giỏ"}
        </button>

      </div>
    </div>
  );
}