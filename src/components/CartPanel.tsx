
import type { CartItem } from "../utils/cart";
import { calcTotal } from "../utils/cart";
import { formatPrice } from "../utils/format";

// Khai báo props nhận từ App
type Props = {

  // Danh sách sản phẩm trong giỏ hàng
  items: CartItem[];

  // Callback thay đổi số lượng sản phẩm
  onChangeQuantity: (
    productId: number,
    quantity: number
  ) => void;

  // Callback xóa một sản phẩm
  onRemove: (productId: number) => void;

  // Callback đóng giỏ hàng
  onClose: () => void;
};

export default function CartPanel({
  items,
  onChangeQuantity,
  onRemove,
  onClose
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

        <p className="empty">
          Giỏ hàng đang trống.
        </p>

      ) : (

        <ul className="cart-list">

          {/* Duyệt từng sản phẩm trong giỏ hàng */}
          {items.map(({ product, quantity }) => (

            <li
              key={product.id}
              className="cart-item"
            >

              {/* Thông tin sản phẩm */}
              <div>
                <strong>{product.name}</strong>

                <p>
                  {formatPrice(product.price)}
                </p>
              </div>

              {/* Điều chỉnh số lượng */}
              <div className="qty">

                {/* Giảm số lượng đi 1 */}
                <button
                  onClick={() =>
                    onChangeQuantity(
                      product.id,
                      quantity - 1
                    )
                  }
                >
                  −
                </button>

                {/* Số lượng hiện tại */}
                <span>{quantity}</span>

                {/* Tăng số lượng lên 1 */}
                <button
                  onClick={() =>
                    onChangeQuantity(
                      product.id,
                      quantity + 1
                    )
                  }

                  // Khóa nút nếu đã đạt tồn kho
                  disabled={quantity >= product.stock}
                >
                  +
                </button>

              </div>

              {/* Xóa sản phẩm khỏi giỏ */}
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

      {/* Hiển thị tổng tiền giỏ hàng */}
      <div className="cart-total">

        <span>Tổng cộng</span>

        <strong>
          {formatPrice(calcTotal(items))}
        </strong>

      </div>

    </aside>
  );
}
