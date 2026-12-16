// Import Hook quản lý state và khóa gửi đơn
import { useState, useRef } from "react";

// Import kiểu dữ liệu sự kiện form
import type { FormEvent } from "react";

// Import công cụ điều hướng
import { Link, useNavigate } from "react-router";

// Import Hook giỏ hàng
import { useCart } from "../hooks/useCart";

// Import hàm tạo đơn hàng
import { createOrder } from "../services/orderService";

// Import hàm xử lý lỗi
import { getErrorMessage } from "../services/api";

// Import hàm định dạng tiền
import { formatPrice } from "../utils/format";

// Kiểu dữ liệu thông tin giao hàng
type FormData = {
  customerName: string;  // Họ tên khách hàng
  phone: string;         // Số điện thoại
  address: string;       // Địa chỉ giao hàng
};

// Component trang đặt hàng
export default function CheckoutPage() {

  // Lấy sản phẩm, tổng tiền và hàm xóa giỏ
  const { items, total, clear } = useCart();

  // Hook điều hướng
  const navigate = useNavigate();

  // State lưu thông tin khách hàng
  const [form, setForm] = useState<FormData>({
    customerName: "",
    phone: "",
    address: "",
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

  // ==========================================
  // 1. KIỂM TRA GIỎ HÀNG
  // ==========================================

  // Không cho đặt hàng nếu giỏ hàng rỗng
  if (items.length === 0) {
    return (
      <div className="container status">

        <p>Giỏ hàng đang trống.</p>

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
      e.customerName = "Nhập họ tên";
    }

    // Kiểm tra số điện thoại gồm 10 số, bắt đầu bằng 0
    if (!/^0\d{9}$/.test(form.phone.trim())) {
      e.phone =
        "Số điện thoại gồm 10 số, bắt đầu bằng 0";
    }

    // Kiểm tra địa chỉ có ít nhất 5 ký tự
    if (form.address.trim().length < 5) {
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
      const order = await createOrder({

        // Họ tên khách hàng
        customerName: form.customerName.trim(),

        // Số điện thoại khách hàng
        phone: form.phone.trim(),

        // Địa chỉ giao hàng
        address: form.address.trim(),

        // Gửi danh sách mã sản phẩm và số lượng
        items: items.map((item) => ({
          productId: item.product.id,
          quantity: item.quantity,
        })),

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

        {/* Ô nhập họ tên */}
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

          {/* Lỗi họ tên */}
          {errors.customerName && (
            <small className="error">
              {errors.customerName}
            </small>
          )}

        </label>

        {/* Ô nhập số điện thoại */}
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

          {/* Lỗi số điện thoại */}
          {errors.phone && (
            <small className="error">
              {errors.phone}
            </small>
          )}

        </label>

        {/* Ô nhập địa chỉ giao hàng */}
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

          {/* Lỗi địa chỉ */}
          {errors.address && (
            <small className="error">
              {errors.address}
            </small>
          )}

        </label>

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

          {submitting
            ? "Đang gửi đơn hàng..."
            : `Đặt hàng · ${formatPrice(total)}`}

        </button>

        {/* Quay về giỏ hàng */}
        <Link to="/cart">
          ← Quay về giỏ hàng
        </Link>

      </form>

      {/* Khung thông tin đơn hàng */}
      <aside className="order-summary">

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