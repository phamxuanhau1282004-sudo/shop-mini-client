
import type { CartItem } from "../utils/cart";
import { calcTotal } from "../utils/cart";
import { formatPrice } from "../utils/format";

// Khai báo các props nhận từ App
type Props = {
  // Danh sách sản phẩm trong giỏ hàng
  items: CartItem[];

  // Hàm thay đổi số lượng sản phẩm
  onChangeQuantity: (productId: number, quantity: number) => void;

  // Hàm xóa một sản phẩm
  onRemove: (productId: number) => void;

  // Hàm đóng giỏ hàng
  onClose: () => void;

  // Hàm xóa toàn bộ giỏ hàng - Bài tập 1
  onClear: () => void;
};

export default function CartPanel({
  items,
  onChangeQuantity,
  onRemove,
  onClose,
  onClear,
}: Props) {
  return (
    <aside className="cart-panel">

      {/* Phần đầu giỏ hàng */}
      <div className="cart-head">
        <h2>Giỏ hàng</h2>

        {/* Nút đóng giỏ hàng */}
        <button
          className="icon-btn"
          onClick={onClose}
          aria-label="Đóng giỏ hàng"
        >
          ×
        </button>
      </div>

      {/* Kiểm tra giỏ hàng có rỗng không */}
      {items.length === 0 ? (

        /* Bài tập 3: Giao diện khi giỏ hàng trống */
        <div className="cart-empty">

          {/* Biểu tượng giỏ hàng */}
          <span className="cart-empty-icon">🛒</span>

          <p className="empty">
            Giỏ hàng đang trống.
          </p>

          {/* Đóng giỏ hàng để tiếp tục mua sắm */}
          <button
            className="btn"
            onClick={onClose}
          >
            Tiếp tục mua sắm
          </button>
        </div>

      ) : (

        /* Hiển thị danh sách sản phẩm trong giỏ */
        <ul className="cart-list">

          {items.map(({ product, quantity }) => (
            <li key={product.id} className="cart-item">

              {/* Tên và giá sản phẩm */}
              <div>
                <strong>{product.name}</strong>
                <p>{formatPrice(product.price)}</p>
              </div>

              {/* Khu vực tăng giảm số lượng */}
              <div className="qty">

                {/* Nút giảm số lượng */}
                <button
                  onClick={() =>
                    onChangeQuantity(product.id, quantity - 1)
                  }
                >
                  −
                </button>

                {/* Số lượng hiện tại */}
                <span>{quantity}</span>

                {/* Nút tăng số lượng */}
                <button
                  onClick={() =>
                    onChangeQuantity(product.id, quantity + 1)
                  }
                  disabled={quantity >= product.stock}
                >
                  +
                </button>

              </div>

              {/* Nút xóa một sản phẩm */}
              <button
                className="link-btn"
                onClick={() => onRemove(product.id)}
              >
                Xóa
              </button>

            </li>
          ))}

        </ul>
      )}

      {/* Bài tập 1: Nút xóa toàn bộ giỏ hàng */}
      {/* Chỉ hiển thị khi giỏ hàng có sản phẩm */}
      {items.length > 0 && (
        <button
          className="clear-cart-btn"
          onClick={onClear}
        >
          Xóa hết
        </button>
      )}

      {/* Tính và hiển thị tổng tiền */}
      <div className="cart-total">
        <span>Tổng cộng</span>
        <strong>
          {formatPrice(calcTotal(items))}
        </strong>
      </div>

    </aside>
  );
}
