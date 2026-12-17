

// Import Hook quản lý state và khóa gửi đơn
import { useState, useRef } from "react";

// Import kiểu dữ liệu sự kiện
import type { FormEvent } from "react";

// Import công cụ điều hướng
import { Link, useNavigate } from "react-router";

// Import Hook giỏ hàng và xác thực
import { useCart } from "../hooks/useCart";
import { useAuth } from "../hooks/useAuth";

// Import API đặt hàng
import { createOrder } from "../services/orderService";

// Import hàm xử lý lỗi
import { getErrorMessage } from "../services/api";

// Import hàm định dạng tiền
import { formatPrice } from "../utils/format";

// Import kiểu dữ liệu thanh toán
import type { PaymentMethod } from "../types/api";

// Import CSS mới
import "../styles/checkout.css";

// ==========================================
// 1. KHAI BÁO KIỂU DỮ LIỆU
// ==========================================

type FormData = {
  customerName: string;
  phone: string;
  address: string;
};

// ==========================================
// 2. COMPONENT TRANG THANH TOÁN
// ==========================================

export default function CheckoutPage() {

  // Lấy thông tin giỏ hàng
  const { items, total, clear } = useCart();

  // Lấy thông tin khách hàng
  const { user } = useAuth();

  // Hook chuyển trang
  const navigate = useNavigate();

  // Khởi tạo thông tin giao hàng từ tài khoản
  const [form, setForm] = useState<FormData>({
    customerName: user?.fullName ?? "",
    phone: user?.phone ?? "",
    address: user?.address ?? "",
  });

  // Lưu lỗi kiểm tra dữ liệu
  const [errors, setErrors] =
    useState<Partial<FormData>>({});

  // Trạng thái gửi đơn hàng
  const [submitting, setSubmitting] =
    useState(false);

  // Lỗi trả về từ Backend
  const [serverError, setServerError] =
    useState("");

  // Khóa tránh gửi nhiều đơn hàng
  const submitLock = useRef(false);

  // Mặc định sử dụng COD
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("cod");

  // Tính tổng số lượng sản phẩm
  const totalQuantity = items.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  // ==========================================
  // 3. KIỂM TRA GIỎ HÀNG RỖNG
  // ==========================================

  if (items.length === 0) {

    return (
      <div className="container pxh-checkout-empty">

        <div className="pxh-checkout-empty-icon">
          🛒
        </div>

        <h2>Giỏ hàng đang trống</h2>

        <p>
          Hãy chọn sản phẩm trước khi đặt hàng.
        </p>

        <Link
          to="/"
          className="pxh-checkout-submit"
        >
          Tiếp tục mua sắm
        </Link>

      </div>
    );

  }

  // ==========================================
  // 4. CẬP NHẬT THÔNG TIN GIAO HÀNG
  // ==========================================

  const handleChange = (
    name: keyof FormData,
    value: string
  ) => {

    // Cập nhật giá trị ô nhập
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Xóa lỗi khi người dùng chỉnh sửa
    setErrors((prev) => ({
      ...prev,
      [name]: undefined,
    }));

  };

  // ==========================================
  // 5. KIỂM TRA DỮ LIỆU
  // ==========================================

  const validate = (): boolean => {

    const e: Partial<FormData> = {};

    // Kiểm tra họ tên
    if (form.customerName.trim().length < 2) {
      e.customerName = "Vui lòng nhập họ tên";
    } else if (form.customerName.trim().length > 100) {
      e.customerName = "Họ tên tối đa 100 ký tự";
    }

    // Kiểm tra số điện thoại
    if (!/^0\d{9}$/.test(form.phone.trim())) {
      e.phone =
        "Số điện thoại gồm 10 số, bắt đầu bằng 0";
    }

    // Kiểm tra địa chỉ
    if (form.address.trim().length < 5) {
      e.address = "Vui lòng nhập địa chỉ giao hàng";
    } else if (form.address.trim().length > 255) {
      e.address = "Địa chỉ tối đa 255 ký tự";
    }

    // Lưu lỗi
    setErrors(e);

    return Object.keys(e).length === 0;

  };

  // ==========================================
  // 6. XỬ LÝ ĐẶT HÀNG
  // ==========================================

  const handleSubmit = async (e: FormEvent) => {

    // Ngăn tải lại trang
    e.preventDefault();

    // Yêu cầu đăng nhập
    if (!user) {

      navigate("/login", {
        replace: true,
        state: {
          from: "/checkout",
        },
      });

      return;
    }

    // Ngăn gửi đơn nhiều lần
    if (submitLock.current) return;

    // Kiểm tra dữ liệu
    if (!validate()) return;

    // Khóa thao tác
    submitLock.current = true;

    setSubmitting(true);
    setServerError("");

    try {

      // Gửi đơn hàng đến Backend
      const order = await createOrder({

        customerName: form.customerName.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),

        // Phương thức COD hoặc payOS
        paymentMethod,

        // Backend tự tính tổng tiền sản phẩm
        items: items.map((item) => ({
          productId: item.product.id,
          quantity: item.quantity,
        })),

      });

      // Xóa giỏ hàng sau khi Backend tạo đơn thành công
      clear();

      // Kiểm tra phương thức thanh toán từ Backend
      if (
        order.paymentMethod === "payos" &&
        order.paymentStatus === "unpaid" &&
        order.status === "pending"
      ) {

        // Thanh toán online sẽ chuyển thẳng đến trang QR
        navigate(`/payment/${order.id}`, {
          replace: true,
        });

      } else {

        // COD chuyển đến trang đặt hàng thành công
        navigate(`/orders/${order.id}`, {
          replace: true,
        });

      }

    } catch (err) {

      // Hiển thị thông báo lỗi
      setServerError(getErrorMessage(err));

    } finally {

      // Mở khóa thao tác
      submitLock.current = false;
      setSubmitting(false);

    }

  };

  // ==========================================
  // 7. HIỂN THỊ GIAO DIỆN
  // ==========================================

  return (
    <div className="container pxh-checkout-page">

      {/* Đường dẫn điều hướng */}
      <div className="pxh-checkout-breadcrumb">

        <Link to="/">Trang chủ</Link>

        <span>/</span>

        <Link to="/cart">Giỏ hàng</Link>

        <span>/</span>

        <span>Thanh toán</span>

      </div>

      {/* Tiêu đề trang */}
      <div className="pxh-checkout-heading">

        <div>
          <h1>Thanh toán</h1>

          <p>
            Kiểm tra thông tin và hoàn tất đơn hàng.
          </p>
        </div>

        <Link
          to="/cart"
          className="pxh-checkout-back"
        >
          ← Quay về giỏ hàng
        </Link>

      </div>

      {/* Bố cục hai cột */}
      <div className="pxh-checkout-layout">

        {/* =====================================
            CỘT TRÁI: THÔNG TIN GIAO HÀNG
        ====================================== */}

        <form
          className="pxh-checkout-card pxh-checkout-form"
          onSubmit={handleSubmit}
          noValidate
        >

          <h2>Thông tin giao hàng</h2>

          {/* Tài khoản đang đặt hàng */}
          {user && (

            <div className="pxh-checkout-account">

              {user.avatarUrl ? (

                <img
                  src={user.avatarUrl}
                  alt={user.fullName}
                  className="pxh-checkout-avatar"
                />

              ) : (

                <div className="pxh-checkout-avatar">
                  {user.fullName.charAt(0).toUpperCase()}
                </div>

              )}

              <div>

                <strong>{user.fullName}</strong>

                <p>{user.email}</p>

              </div>

            </div>

          )}

          {/* Ô nhập họ tên */}
          <label className="pxh-checkout-field">

            <span>Họ và tên *</span>

            <input
              type="text"
              autoComplete="name"
              placeholder="Nhập họ và tên"
              maxLength={100}
              value={form.customerName}
              disabled={submitting}
              onChange={(e) =>
                handleChange(
                  "customerName",
                  e.target.value
                )
              }
            />

            {errors.customerName && (
              <small className="pxh-checkout-error">
                {errors.customerName}
              </small>
            )}

          </label>

          {/* Ô nhập số điện thoại */}
          <label className="pxh-checkout-field">

            <span>Số điện thoại *</span>

            <input
              type="tel"
              autoComplete="tel"
              placeholder="Nhập số điện thoại"
              maxLength={10}
              value={form.phone}
              disabled={submitting}
              onChange={(e) =>
                handleChange("phone", e.target.value)
              }
            />

            {errors.phone && (
              <small className="pxh-checkout-error">
                {errors.phone}
              </small>
            )}

          </label>

          {/* Ô nhập địa chỉ */}
          <label className="pxh-checkout-field">

            <span>Địa chỉ giao hàng *</span>

            <textarea
              rows={3}
              autoComplete="street-address"
              placeholder="Số nhà, đường, phường/xã, tỉnh/thành phố"
              maxLength={255}
              value={form.address}
              disabled={submitting}
              onChange={(e) =>
                handleChange("address", e.target.value)
              }
            />

            {errors.address && (
              <small className="pxh-checkout-error">
                {errors.address}
              </small>
            )}

          </label>

          {/* =====================================
              PHƯƠNG THỨC THANH TOÁN
          ====================================== */}

          <fieldset
            className="pxh-checkout-methods"
            disabled={submitting}
          >

            <legend>Phương thức thanh toán</legend>

            <div className="pxh-checkout-method-grid">

              {/* Phương thức COD */}
              <label
                className={
                  `pxh-checkout-method ${
                    paymentMethod === "cod"
                      ? "selected"
                      : ""
                  }`
                }
              >

                <div className="pxh-checkout-method-top">

                  <span className="pxh-checkout-method-icon">
                    🚚
                  </span>

                  <input
                    type="radio"
                    name="paymentMethod"
                    value="cod"
                    checked={paymentMethod === "cod"}
                    onChange={() =>
                      setPaymentMethod("cod")
                    }
                  />

                </div>

                <strong>Thanh toán khi nhận hàng</strong>

                <small>
                  Thanh toán tiền mặt khi nhận sản phẩm.
                </small>

                <span className="pxh-checkout-method-tag">
                  COD
                </span>

              </label>

              {/* Phương thức payOS */}
              <label
                className={
                  `pxh-checkout-method ${
                    paymentMethod === "payos"
                      ? "selected"
                      : ""
                  }`
                }
              >

                <div className="pxh-checkout-method-top">

                  <span className="pxh-checkout-method-icon">
                    💳
                  </span>

                  <input
                    type="radio"
                    name="paymentMethod"
                    value="payos"
                    checked={paymentMethod === "payos"}
                    onChange={() =>
                      setPaymentMethod("payos")
                    }
                  />

                </div>

                <strong>Chuyển khoản ngân hàng</strong>

                <small>
                  Quét mã QR bằng ứng dụng ngân hàng.
                </small>

                <span className="pxh-checkout-method-tag">
                  payOS
                </span>

              </label>

            </div>

          </fieldset>

          {/* Thông tin phương thức đang chọn */}
          <div className="pxh-checkout-notice">

            {paymentMethod === "cod"
              ? "Bạn sẽ thanh toán khi nhận được sản phẩm."
              : "Vui lòng hoàn tất thanh toán chuyển khoản để đơn hàng được xử lý."}

          </div>

          {/* Hiển thị lỗi Backend */}
          {serverError && (

            <p
              className="pxh-checkout-server-error"
              role="alert"
            >
              {serverError}
            </p>

          )}

          {/* Nút đặt hàng */}
          <button
            type="submit"
            className="pxh-checkout-submit"
            disabled={submitting}
          >

            {submitting
              ? "Đang xử lý đơn hàng..."
              : `${
                  paymentMethod === "payos"
                    ? "Đặt hàng và thanh toán"
                    : "Đặt hàng"
                } · ${formatPrice(total)}`}

          </button>

        </form>

        {/* =====================================
            CỘT PHẢI: TÓM TẮT ĐƠN HÀNG
        ====================================== */}

        <aside className="pxh-checkout-card pxh-checkout-summary">

          <div className="pxh-checkout-summary-heading">

            <h2>Đơn hàng của bạn</h2>

            <span>
              {totalQuantity} sản phẩm
            </span>

          </div>

          {/* Danh sách sản phẩm */}
          <div className="pxh-checkout-products">

            {items.map(({ product, quantity }) => (

              <div
                key={product.id}
                className="pxh-checkout-product"
              >

                {/* Ảnh sản phẩm */}
                <div className="pxh-checkout-product-photo">

                  {product.image ? (

                    <img
                      src={product.image}
                      alt={product.name}
                      loading="lazy"
                    />

                  ) : (

                    <span>📦</span>

                  )}

                  {/* Số lượng trên ảnh */}
                  <span className="pxh-checkout-quantity">
                    {quantity}
                  </span>

                </div>

                {/* Tên và đơn giá */}
                <div className="pxh-checkout-product-info">

                  <Link to={`/products/${product.id}`}>
                    {product.name}
                  </Link>

                  <p>
                    Đơn giá: {formatPrice(product.price)}
                  </p>

                  <small>
                    Số lượng: {quantity}
                  </small>

                </div>

                {/* Thành tiền */}
                <strong className="pxh-checkout-line-total">

                  {formatPrice(
                    product.price * quantity
                  )}

                </strong>

              </div>

            ))}

          </div>

          {/* Tổng hợp số tiền */}
          <div className="pxh-checkout-calculation">

            <div className="pxh-checkout-calculation-row">

              <span>Tạm tính</span>

              <strong>{formatPrice(total)}</strong>

            </div>

            <div className="pxh-checkout-calculation-row">

              <span>Tổng số lượng</span>

              <span>{totalQuantity} sản phẩm</span>

            </div>

          </div>

          {/* Tổng thanh toán */}
          <div className="pxh-checkout-grand-total">

            <span>Tổng thanh toán</span>

            <strong>{formatPrice(total)}</strong>

          </div>

          {/* Phương thức thanh toán hiện tại */}
          <div className="pxh-checkout-summary-method">

            <span>
              {paymentMethod === "cod" ? "🚚" : "💳"}
            </span>

            <span>
              {paymentMethod === "cod"
                ? "Thanh toán khi nhận hàng"
                : "Chuyển khoản qua payOS"}
            </span>

          </div>

          {/* Chỉnh sửa giỏ hàng */}
          <Link
            to="/cart"
            className="pxh-checkout-edit-cart"
          >
            Chỉnh sửa giỏ hàng
          </Link>

        </aside>

      </div>

    </div>
  );
}
