// Import công cụ điều hướng
import { Link } from "react-router";

// Import Hook quản lý giỏ hàng
import { useCart } from "../hooks/useCart";

// Import hàm định dạng tiền
import { formatPrice } from "../utils/format";

// Import component ảnh sản phẩm
import OrderItemImage
  from "../components/account/OrderItemImage";

// Import CSS
import "../styles/order-detail.css";
import "../styles/cart.css";

// ==========================================
// COMPONENT TRANG GIỎ HÀNG
// ==========================================

export default function CartPage() {

  // ==========================================
  // 1. LẤY DỮ LIỆU TỪ CART CONTEXT
  // ==========================================

  const {
    items,
    total,
    count,
    changeQuantity,
    remove,
    clear,
  } = useCart();

  // ==========================================
  // 2. KIỂM TRA TỒN KHO
  // ==========================================

  const hasStockIssue = items.some(

    ({ product, quantity }) =>

      product.stock <= 0 ||

      quantity > product.stock ||

      quantity < 1

  );

  // ==========================================
  // 3. XÓA TOÀN BỘ GIỎ HÀNG
  // ==========================================

  const handleClearCart = () => {

    const confirmed = window.confirm(

      "Bạn có chắc muốn xóa toàn bộ sản phẩm trong giỏ hàng?"

    );

    if (confirmed) {

      clear();

    }

  };

  // ==========================================
  // 4. HIỂN THỊ GIAO DIỆN
  // ==========================================

  return (

    <div className="container pxh-shopping-cart-page">

      {/* Đường dẫn điều hướng */}
      <div className="pxh-shopping-cart-breadcrumb">

        <Link to="/">Trang chủ</Link>

        <span>/</span>

        <span>Giỏ hàng</span>

      </div>

      {/* Tiêu đề trang */}
      <div className="pxh-shopping-cart-heading">

        <h1>Giỏ hàng của tôi</h1>

        <span className="pxh-shopping-cart-quantity-badge">

          {count} sản phẩm

        </span>

      </div>

      {/* ======================================
          GIỎ HÀNG TRỐNG
          ====================================== */}

      {items.length === 0 ? (

        <section className="pxh-shopping-cart-empty">

          <div className="pxh-shopping-cart-empty-symbol">
            🛒
          </div>

          <h2>Giỏ hàng của bạn đang trống</h2>

          <p>
            Hãy khám phá và lựa chọn những sản phẩm
            yêu thích tại Shop PXH.
          </p>

          <Link
            to="/"
            className="pxh-shopping-cart-checkout-button"
          >
            Tiếp tục mua sắm
          </Link>

        </section>

      ) : (

        <>

          {/* ==================================
              BỐ CỤC GIỎ HÀNG HAI CỘT
              ================================== */}

          <div className="pxh-shopping-cart-layout">

            {/* ================================
                CỘT TRÁI - SẢN PHẨM
                ================================ */}

            <section className="pxh-shopping-cart-items-card">

              {/* Tiêu đề danh sách */}
              <div className="pxh-shopping-cart-card-heading">

                <h2>Sản phẩm trong giỏ hàng</h2>

                {/* Xóa toàn bộ giỏ hàng */}
                <button

                  type="button"

                  className="pxh-shopping-cart-clear-button"

                  onClick={handleClearCart}

                >

                  <span aria-hidden="true">
                    🗑
                  </span>

                  Xóa tất cả

                </button>

              </div>

              {/* Tiêu đề các cột */}
              <div className="pxh-shopping-cart-table-heading">

                <span>Sản phẩm</span>

                <span>Số lượng</span>

                <span>Thành tiền</span>

                <span>Thao tác</span>

              </div>

              {/* ==============================
                  DANH SÁCH SẢN PHẨM
                  ============================== */}

              <div className="pxh-shopping-cart-items">

                {items.map(({ product, quantity }) => (

                  <article

                    key={product.id}

                    className="pxh-shopping-cart-item"

                  >

                    {/* Hình ảnh và tên sản phẩm */}
                    <div className="pxh-shopping-cart-product-info">

                      <Link

                        to={`/products/${product.id}`}

                        className="pxh-shopping-cart-product-image"

                      >

                        <OrderItemImage

                          image={product.image}

                          name={product.name}

                        />

                      </Link>

                      {/* Thông tin sản phẩm */}
                      <div className="pxh-shopping-cart-product-content">

                        <Link

                          to={`/products/${product.id}`}

                          className="pxh-shopping-cart-product-name"

                        >

                          {product.name}

                        </Link>

                        {/* Danh mục sản phẩm */}
                        {product.category && (

                          <span className="pxh-shopping-cart-category">

                            {product.category}

                          </span>

                        )}

                        {/* Đơn giá */}
                        <span className="pxh-shopping-cart-unit-price">

                          {formatPrice(product.price)}

                        </span>

                        {/* Trạng thái tồn kho */}
                        {product.stock <= 0 ? (

                          <span className="pxh-shopping-cart-stock out">

                            Hết hàng

                          </span>

                        ) : quantity > product.stock ? (

                          <span className="pxh-shopping-cart-stock out">

                            Chỉ còn {product.stock} sản phẩm

                          </span>

                        ) : (

                          <span className="pxh-shopping-cart-stock available">

                            Còn hàng

                          </span>

                        )}

                      </div>

                    </div>

                    {/* ==========================
                        ĐIỀU CHỈNH SỐ LƯỢNG
                        ========================== */}

                    <div className="pxh-shopping-cart-quantity-area">

                      <div className="pxh-shopping-cart-quantity-control">

                        {/* Giảm số lượng */}
                        <button

                          type="button"

                          aria-label={
                            `Giảm số lượng ${product.name}`
                          }

                          disabled={
                            quantity <= 1 ||
                            product.stock <= 0
                          }

                          onClick={() =>

                            changeQuantity(
                              product.id,
                              quantity - 1
                            )

                          }

                        >

                          −

                        </button>

                        <span aria-live="polite">
                          {quantity}
                        </span>

                        {/* Tăng số lượng */}
                        <button

                          type="button"

                          aria-label={
                            `Tăng số lượng ${product.name}`
                          }

                          disabled={
                            quantity >= product.stock
                          }

                          onClick={() =>

                            changeQuantity(
                              product.id,
                              quantity + 1
                            )

                          }

                        >

                          +

                        </button>

                      </div>

                      {/* Thông báo đạt tồn kho */}
                      {product.stock > 0 &&
                       quantity >= product.stock && (

                        <small className="pxh-shopping-cart-quantity-note">

                          Tối đa {product.stock}

                        </small>

                      )}

                    </div>

                    {/* Thành tiền */}
                    <div className="pxh-shopping-cart-item-price">

                      <small>Thành tiền</small>

                      <strong>

                        {formatPrice(
                          product.price * quantity
                        )}

                      </strong>

                    </div>

                    {/* Xóa sản phẩm */}
                    <button

                      type="button"

                      className="pxh-shopping-cart-remove-button"

                      title="Xóa sản phẩm"

                      aria-label={
                        `Xóa ${product.name} khỏi giỏ hàng`
                      }

                      onClick={() => remove(product.id)}

                    >

                      <span aria-hidden="true">

                        🗑

                      </span>

                    </button>

                  </article>

                ))}

              </div>

              {/* Tiếp tục mua sắm */}
              <div className="pxh-shopping-cart-card-footer">

                <Link

                  to="/"

                  className="pxh-shopping-cart-continue-link"

                >

                  Tiếp tục mua sắm

                </Link>

              </div>

            </section>

            {/* ================================
                CỘT PHẢI - TỔNG TIỀN
                ================================ */}

            <aside className="pxh-shopping-cart-summary-card">

              <h2>Tóm tắt đơn hàng</h2>

              {/* Thông tin tổng quan */}
              <div className="pxh-shopping-cart-summary-details">

                <div className="pxh-shopping-cart-summary-row">

                  <span>Loại sản phẩm</span>

                  <strong>{items.length}</strong>

                </div>

                <div className="pxh-shopping-cart-summary-row">

                  <span>Số lượng sản phẩm</span>

                  <strong>{count}</strong>

                </div>

                <div className="pxh-shopping-cart-summary-row">

                  <span>Tạm tính</span>

                  <strong>{formatPrice(total)}</strong>

                </div>

              </div>

              {/* Tổng tiền */}
              <div className="pxh-shopping-cart-grand-total">

                <span>Tổng cộng</span>

                <strong>

                  {formatPrice(total)}

                </strong>

              </div>

              {/* Cảnh báo tồn kho */}
              {hasStockIssue && (

                <div
                  className="pxh-shopping-cart-stock-warning"
                  role="alert"
                >

                  Một số sản phẩm không đủ tồn kho.

                  Vui lòng điều chỉnh số lượng hoặc
                  xóa sản phẩm không thể mua.

                </div>

              )}

              {/* Nút đặt hàng */}
              {hasStockIssue ? (

                <button

                  type="button"

                  className="pxh-shopping-cart-checkout-button"

                  disabled

                >

                  Không thể đặt hàng

                </button>

              ) : (

                <Link

                  to="/checkout"

                  className="pxh-shopping-cart-checkout-button"

                >

                  Tiến hành đặt hàng

                </Link>

              )}

              {/* Thông tin kiểm tra đơn hàng */}
              <div className="pxh-shopping-cart-secure-note">

                Giá và tồn kho sẽ được kiểm tra lại
                khi đặt hàng.

              </div>

            </aside>

          </div>

          {/* ==================================
              CHÍNH SÁCH CỬA HÀNG
              ================================== */}

          <div className="pxh-shopping-cart-benefits">

            <div className="pxh-shopping-cart-benefit">

              <span className="pxh-shopping-cart-benefit-icon">

                🛡️

              </span>

              <div>

                <strong>Thanh toán</strong>

                <small>COD và chuyển khoản payOS</small>

              </div>

            </div>

            <div className="pxh-shopping-cart-benefit">

              <span className="pxh-shopping-cart-benefit-icon">

                🚚

              </span>

              <div>

                <strong>Giao hàng</strong>

                <small>Nhận hàng tại địa chỉ của bạn</small>

              </div>

            </div>

            <div className="pxh-shopping-cart-benefit">

              <span className="pxh-shopping-cart-benefit-icon">

                🎧

              </span>

              <div>

                <strong>Hỗ trợ khách hàng</strong>

                <small>Hỗ trợ trong quá trình mua sắm</small>

              </div>

            </div>

          </div>

        </>

      )}

    </div>

  );

}