// Import Hook quản lý state và khóa gửi đơn
import { useState, useRef } from "react";

// Import kiểu dữ liệu sự kiện form
import type { FormEvent } from "react";

// Import công cụ điều hướng
import {
  Link,
  useNavigate
} from "react-router";

// Import Hook giỏ hàng
import { useCart } from "../hooks/useCart";

// Import hàm tạo đơn hàng
import { createOrder } from "../services/orderService";

// Import hàm xử lý lỗi
import { getErrorMessage } from "../services/api";

// Import hàm định dạng tiền
import { formatPrice } from "../utils/format";

// LAB 8: Import Hook xác thực
import { useAuth } from "../hooks/useAuth";

import type { PaymentMethod } from "../types/api";

import "../styles/payment.css";

// ==========================================
// KHAI BÁO KIỂU DỮ LIỆU FORM
// ==========================================

type FormData = {
  customerName: string;  // Họ tên khách hàng
  phone: string;         // Số điện thoại
  address: string;       // Địa chỉ giao hàng
};


// ==========================================
// COMPONENT TRANG ĐẶT HÀNG
// ==========================================

export default function CheckoutPage() {

  // Lấy sản phẩm, tổng tiền và hàm xóa giỏ
  const { items, total, clear } = useCart();

  // LAB 8: Lấy thông tin tài khoản hiện tại
  const { user } = useAuth();

  // Hook điều hướng
  const navigate = useNavigate();

  // State lưu thông tin khách hàng
  const [form, setForm] = useState<FormData>({

    // LAB 8: Tự động điền họ tên tài khoản đăng nhập
    customerName: user?.fullName ?? "",

    // Số điện thoại mặc định trống
    phone: user?.phone ?? "",

    // Địa chỉ giao hàng mặc định trống
    address: user?.address ?? "",

  });

  // State lưu lỗi của từng ô nhập
  const [errors, setErrors] =
    useState<Partial<FormData>>({});

  // State kiểm tra đang gửi đơn hàng
  const [submitting, setSubmitting] =
    useState(false);

  // State lưu thông báo lỗi từ Backend
  const [serverError, setServerError] =
    useState("");

  // Ngăn người dùng gửi đơn nhiều lần liên tiếp
  const submitLock = useRef(false);

  // Mặc định thanh toán khi nhận hàng
  const [paymentMethod, setPaymentMethod] =
  useState<PaymentMethod>("cod");

  // ==========================================
  // 1. KIỂM TRA GIỎ HÀNG
  // ==========================================

  // Không cho đặt hàng nếu giỏ hàng rỗng
  if (items.length === 0) {

    return (
      <div className="container status">

        {/* Thông báo giỏ hàng rỗng */}
        <p>Giỏ hàng đang trống.</p>

        {/* Quay về trang chủ */}
        <Link to="/">
          ← Tiếp tục mua sắm
        </Link>

      </div>
    );

  }


  // ==========================================
  // 2. XỬ LÝ THAY ĐỔI Ô NHẬP
  // ==========================================

  // Hàm cập nhật thông tin khách hàng
  const handleChange = (
    name: keyof FormData,
    value: string
  ) => {

    // Cập nhật trường dữ liệu tương ứng
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Xóa thông báo lỗi của trường đang nhập
    setErrors((prev) => ({
      ...prev,
      [name]: undefined,
    }));

  };


  // ==========================================
  // 3. KIỂM TRA DỮ LIỆU FORM
  // ==========================================

  // Hàm kiểm tra thông tin đặt hàng
  const validate = (): boolean => {

    // Tạo đối tượng chứa các lỗi
    const e: Partial<FormData> = {};

    // Kiểm tra họ tên có ít nhất 2 ký tự
    if (form.customerName.trim().length < 2) {

      // Lưu lỗi họ tên
      e.customerName = "Nhập họ tên";

    }

    // Kiểm tra số điện thoại gồm 10 số, bắt đầu bằng 0
    if (!/^0\d{9}$/.test(form.phone.trim())) {

      // Lưu lỗi số điện thoại
      e.phone =
        "Số điện thoại gồm 10 số, bắt đầu bằng 0";

    }

    // Kiểm tra địa chỉ có ít nhất 5 ký tự
    if (form.address.trim().length < 5) {

      // Lưu lỗi địa chỉ
      e.address = "Nhập địa chỉ giao hàng";

    }

    // Lưu thông báo lỗi vào state
    setErrors(e);

    // Trả về true nếu không có lỗi
    return Object.keys(e).length === 0;

  };


  // ==========================================
  // 4. XỬ LÝ GỬI ĐƠN HÀNG
  // ==========================================

  // Hàm xử lý sự kiện submit form
  const handleSubmit = async (e: FormEvent) => {

    // Ngăn trình duyệt tải lại trang
    e.preventDefault();

    // LAB 8: Kiểm tra người dùng đã đăng nhập chưa
    if (!user) {

      // Chuyển đến trang đăng nhập
      navigate("/login", {
        replace: true,
        state: {
          from: "/checkout"
        }
      });

      // Dừng xử lý đặt hàng
      return;

    }

    // Dừng nếu đơn hàng đang được gửi
    if (submitLock.current) return;

    // Dừng nếu dữ liệu form không hợp lệ
    if (!validate()) return;

    // Khóa thao tác gửi đơn
    submitLock.current = true;

    // Bật trạng thái đang gửi
    setSubmitting(true);

    // Xóa thông báo lỗi cũ
    setServerError("");

    try {

      // Gọi API tạo đơn hàng
      // LAB 8: Axios tự động gắn JWT vào request
      const order = await createOrder({

        // Họ tên khách hàng
        customerName: form.customerName.trim(),

        // Số điện thoại khách hàng
        phone: form.phone.trim(),

        // Địa chỉ giao hàng
        address: form.address.trim(),

        // Phương thức thanh toán được chọn
        paymentMethod,

        // Gửi danh sách mã sản phẩm và số lượng
        items: items.map((item) => ({
          productId: item.product.id,
          quantity: item.quantity,
        })),

        // Không gửi userId từ Client
        // Backend tự lấy userId từ JWT

      });

      // Xóa giỏ hàng sau khi Backend tạo đơn thành công
      clear();

      // Chuyển đến trang xác nhận đơn hàng
      navigate(`/orders/${order.id}`, {
        replace: true,
      });

    } catch (err) {

      // Hiển thị thông báo lỗi từ Backend
      setServerError(getErrorMessage(err));

    } finally {

      // Mở khóa thao tác gửi đơn
      submitLock.current = false;

      // Tắt trạng thái đang gửi
      setSubmitting(false);

    }

  };


  // ==========================================
  // 5. HIỂN THỊ GIAO DIỆN
  // ==========================================

  return (
    <div className="container checkout">

      {/* Form nhập thông tin giao hàng */}
      <form
        className="form checkout-form"
        onSubmit={handleSubmit}
        noValidate
      >

        <h2>Thông tin giao hàng</h2>

        {/* LAB 8: Hiển thị tài khoản đang đặt hàng */}
        {user && (
          <div className="checkout-account">

            {/* Họ tên tài khoản */}
            <strong>
              Tài khoản: {user.fullName}
            </strong>

            {/* Email tài khoản */}
            <p>{user.email}</p>

          </div>
        )}


        {/* ==========================================
            Ô NHẬP HỌ TÊN
            ========================================== */}

        <label>

          Họ tên

          <input
            type="text"
            placeholder="Nhập họ và tên"
            value={form.customerName}
            disabled={submitting}
            onChange={(e) =>
              handleChange(
                "customerName",
                e.target.value
              )
            }
          />

          {/* Hiển thị lỗi họ tên */}
          {errors.customerName && (
            <small className="error">
              {errors.customerName}
            </small>
          )}

        </label>


        {/* ==========================================
            Ô NHẬP SỐ ĐIỆN THOẠI
            ========================================== */}

        <label>

          Số điện thoại

          <input
            type="tel"
            placeholder="Nhập số điện thoại"
            value={form.phone}
            disabled={submitting}
            onChange={(e) =>
              handleChange(
                "phone",
                e.target.value
              )
            }
          />

          {/* Hiển thị lỗi số điện thoại */}
          {errors.phone && (
            <small className="error">
              {errors.phone}
            </small>
          )}

        </label>


        {/* ==========================================
            Ô NHẬP ĐỊA CHỈ GIAO HÀNG
            ========================================== */}

        <label>

          Địa chỉ giao hàng

          <textarea
            rows={3}
            placeholder="Nhập địa chỉ nhận hàng"
            value={form.address}
            disabled={submitting}
            onChange={(e) =>
              handleChange(
                "address",
                e.target.value
              )
            }
          />

          {/* Hiển thị lỗi địa chỉ */}
          {errors.address && (
            <small className="error">
              {errors.address}
            </small>
          )}

        </label>

        {/* Phương thức thanh toán */}
<fieldset className="pxh-payment-methods">

<legend>Phương thức thanh toán</legend>

{/* Thanh toán COD */}
<label
  className={
    `pxh-payment-option ${
      paymentMethod === "cod"
        ? "selected"
        : ""
    }`
  }
>

  <input
    type="radio"
    name="paymentMethod"
    value="cod"
    checked={paymentMethod === "cod"}
    disabled={submitting}
    onChange={() => setPaymentMethod("cod")}
  />

  <span className="pxh-payment-icon">🚚</span>

  <span>
    <strong>
      Thanh toán khi nhận hàng
    </strong>

    <small>
      Thanh toán tiền mặt khi nhận sản phẩm.
    </small>
  </span>

</label>

{/* Thanh toán payOS */}
<label
  className={
    `pxh-payment-option ${
      paymentMethod === "payos"
        ? "selected"
        : ""
    }`
  }
>

  <input
    type="radio"
    name="paymentMethod"
    value="payos"
    checked={paymentMethod === "payos"}
    disabled={submitting}
    onChange={() => setPaymentMethod("payos")}
  />

  <span className="pxh-payment-icon">💳</span>

  <span>

    <strong>
      Thanh toán online bằng payOS
    </strong>

    <small>
      Quét mã QR bằng ứng dụng ngân hàng.
    </small>

  </span>

</label>

</fieldset>

        {/* ==========================================
            THÔNG BÁO LỖI VÀ NÚT ĐẶT HÀNG
            ========================================== */}

        {/* Thông báo lỗi Backend */}
        {serverError && (
          <p className="error">
            {serverError}
          </p>
        )}

        {/* Nút gửi đơn hàng */}
        <button
          className="btn"
          type="submit"
          disabled={submitting}
        >

          {/* Thay đổi nội dung khi đang gửi đơn */}
          {submitting
            ? "Đang gửi đơn hàng..."
            : paymentMethod === "payos"
              ? "Đặt hàng và thanh toán online"
              : `Đặt hàng · ${formatPrice(total)}`}

        </button>

        {/* Quay về giỏ hàng */}
        <Link to="/cart">
          ← Quay về giỏ hàng
        </Link>

      </form>


      {/* ==========================================
          6. KHUNG THÔNG TIN ĐƠN HÀNG
          ========================================== */}

      <aside className="order-summary">

        {/* Hiển thị số loại sản phẩm */}
        <h3>
          Đơn hàng ({items.length} loại sản phẩm)
        </h3>

        {/* Duyệt các sản phẩm trong giỏ hàng */}
        {items.map(({ product, quantity }) => (

          <div
            key={product.id}
            className="order-summary-item"
          >

            {/* Tên và số lượng sản phẩm */}
            <span>
              {product.name} × {quantity}
            </span>

            {/* Thành tiền từng sản phẩm */}
            <strong>
              {formatPrice(
                product.price * quantity
              )}
            </strong>

          </div>

        ))}

        {/* Tổng tiền đơn hàng */}
        <p className="order-total">

          Tổng cộng

          <strong>
            {formatPrice(total)}
          </strong>

        </p>

      </aside>

    </div>
  );
}