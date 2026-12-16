// Import công cụ điều hướng
import { Link } from "react-router";

// Import Hook giỏ hàng
import { useCart } from "../hooks/useCart";

// Import hàm định dạng tiền
import { formatPrice } from "../utils/format";

// Component giỏ hàng xem nhanh
export default function MiniCart() {

  // Lấy danh sách sản phẩm và tổng tiền
  const { items, count, total } = useCart();

  return (
    <div className="pxh-mini-cart">

      {/* Bấm vào sẽ chuyển sang trang giỏ hàng */}
      <Link
        to="/cart"
        className="pxh-cart-trigger"
      >

        <span
          className="pxh-cart-icon"
          aria-hidden="true"
        >
          🛒
        </span>

        <span>Giỏ hàng</span>

        {/* Tổng số lượng sản phẩm */}
        <span className="pxh-cart-count">
          {count}
        </span>

      </Link>

      {/* Popup xuất hiện khi rê chuột */}
      <div className="pxh-cart-popup">

        {/* Tiêu đề popup */}
        <div className="pxh-cart-popup-heading">
          Sản phẩm trong giỏ ({count})
        </div>

        {/* Kiểm tra giỏ hàng rỗng */}
        {items.length === 0 ? (

          <div className="pxh-cart-empty">

            <span aria-hidden="true">🛒</span>

            <p>Giỏ hàng của bạn đang trống.</p>

            <Link to="/">
              Tiếp tục mua sắm
            </Link>

          </div>

        ) : (

          <>

            {/* Danh sách sản phẩm */}
            <div className="pxh-cart-items">

              {items.map(({ product, quantity }) => (

                <div
                  className="pxh-cart-item"
                  key={product.id}
                >

                  {/* Hình ảnh sản phẩm */}
                  <Link
                    to={`/products/${product.id}`}
                    className="pxh-cart-image"
                  >

                    {product.image ? (

                      <img
                        src={product.image}
                        alt={product.name}
                      />

                    ) : (

                      <span>📦</span>

                    )}

                  </Link>

                  {/* Thông tin sản phẩm */}
                  <div className="pxh-cart-item-info">

                    {/* Tên sản phẩm */}
                    <Link
                      to={`/products/${product.id}`}
                      className="pxh-cart-item-name"
                    >
                      {product.name}
                    </Link>

                    {/* Đơn giá và số lượng */}
                    <small>
                      {formatPrice(product.price)}
                      {" × "}
                      {quantity}
                    </small>

                    {/* Thành tiền */}
                    <strong>
                      {formatPrice(
                        product.price * quantity
                      )}
                    </strong>

                  </div>

                </div>

              ))}

            </div>

            {/* Tổng tiền của giỏ hàng */}
            <div className="pxh-cart-popup-footer">

              <div className="pxh-cart-total">

                <span>Tổng tiền</span>

                <strong>
                  {formatPrice(total)}
                </strong>

              </div>

              {/* Nút chuyển đến trang giỏ hàng */}
              <Link
                to="/cart"
                className="pxh-view-cart"
              >
                Xem giỏ hàng
              </Link>

            </div>

          </>

        )}

      </div>

    </div>
  );
}