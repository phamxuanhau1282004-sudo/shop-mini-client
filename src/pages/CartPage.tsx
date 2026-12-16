import { Link } from "react-router";

import { useCart } from "../hooks/useCart";
import { formatPrice } from "../utils/format";

export default function CartPage() {

  // Lấy dữ liệu và các hàm từ Context
  const {
    items,
    total,
    count,
    changeQuantity,
    remove,
  
    // Bài tập 3: Hàm xóa toàn bộ giỏ hàng
    clear,
  } = useCart();


  // ==========================================
  // 1. GIỎ HÀNG TRỐNG
  // ==========================================

  if (items.length === 0) {
    return (
      <div className="container status cart-empty-page">

        <span className="cart-empty-icon">🛒</span>

        <h2>Giỏ hàng đang trống.</h2>

        <p>Hãy lựa chọn sản phẩm bạn yêu thích.</p>

        <Link to="/" className="btn">
          Tiếp tục mua sắm
        </Link>

      </div>
    );
  }


  // ==========================================
  // 2. GIỎ HÀNG CÓ SẢN PHẨM
  // ==========================================

  return (
    <div className="container cart-page">

      {/* Tiêu đề giỏ hàng */}
      <h2 className="section-title">
        Giỏ hàng <small>({count} sản phẩm)</small>
      </h2>

      <div className="cart-table-wrapper">

        <table className="cart-table">

          {/* Tiêu đề các cột */}
          <thead>
            <tr>
              <th>Sản phẩm</th>
              <th>Đơn giá</th>
              <th>Số lượng</th>
              <th>Thành tiền</th>
              <th>Thao tác</th>
            </tr>
          </thead>

          {/* Danh sách sản phẩm */}
          <tbody>

            {items.map(({ product, quantity }) => (

              <tr key={product.id}>

                {/* Hình ảnh và tên sản phẩm */}
                <td>
                  <Link
                    className="cart-product"
                    to={`/products/${product.id}`}
                  >
                    <img
                      src={
                        product.image ||
                        "https://placehold.co/400x300?text=ShopMini"
                      }
                      alt={product.name}
                    />

                    <strong>{product.name}</strong>
                  </Link>
                </td>

                {/* Đơn giá */}
                <td>
                  {formatPrice(product.price)}
                </td>

                {/* Điều chỉnh số lượng */}
                <td>
                  <div className="qty">

                    {/* Giảm số lượng */}
                    <button
                      onClick={() =>
                        changeQuantity(
                          product.id,
                          quantity - 1
                        )
                      }
                    >
                      −
                    </button>

                    <span>{quantity}</span>

                    {/* Tăng số lượng */}
                    <button
                      onClick={() =>
                        changeQuantity(
                          product.id,
                          quantity + 1
                        )
                      }
                      disabled={
                        quantity >= product.stock
                      }
                    >
                      +
                    </button>

                  </div>
                </td>

                {/* Thành tiền của từng sản phẩm */}
                <td className="product-price">
                  {formatPrice(product.price * quantity)}
                </td>

                {/* Xóa sản phẩm */}
                <td>
                  <button
                    className="link-btn"
                    onClick={() => remove(product.id)}
                  >
                    Xóa
                  </button>
                </td>

              </tr>
            ))}

          </tbody>

        </table>
      </div>


      {/* =====================================
          3. TỔNG TIỀN VÀ ĐẶT HÀNG
      ====================================== */}

      <div className="cart-summary">

        {/* Tiếp tục mua sắm */}
        <Link to="/">
          ← Tiếp tục mua sắm
        </Link>
        {/* Bài tập 3: Nút xóa hết giỏ hàng */}
        <button
        className="clear-cart-btn"
        onClick={clear}
        >
        Xóa hết
        </button>
        <div className="cart-summary-total">

          <span>
            Tổng cộng:{" "}
            <strong>{formatPrice(total)}</strong>
          </span>

          {/* Chuyển sang trang nhập thông tin giao hàng */}
          {items.length > 0 && (
            <Link
              to="/checkout"
              className="btn"
            >
              Đặt hàng
            </Link>
          )}

        </div>

      </div>
    </div>
  );
}