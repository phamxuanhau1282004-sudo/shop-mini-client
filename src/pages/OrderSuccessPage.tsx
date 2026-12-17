// Import các Hook React
import {
  useEffect,
  useState,
  useCallback,
} from "react";

// Import component thanh toán payOS
import PayOSPayment from "../components/PayOSPayment";

// Import công cụ điều hướng
import { Link, useParams } from "react-router";

// Import kiểu dữ liệu đơn hàng
import type { Order } from "../types/api";

// Import API lấy chi tiết đơn hàng
import { getOrderById } from "../services/orderService";

// Import hàm xử lý lỗi
import { getErrorMessage } from "../services/api";

// Import hàm định dạng tiền
import { formatPrice } from "../utils/format";

// Import CSS thanh toán
import "../styles/payment.css";


// ==========================================
// KHAI BÁO KIỂU DỮ LIỆU
// ==========================================

type OrderResult = {
  id: string | undefined;
  order?: Order;
  error?: string;
};


// ==========================================
// TÊN TRẠNG THÁI ĐƠN HÀNG
// ==========================================

const statusNames: Record<string, string> = {
  pending: "Chờ xác nhận",
  confirmed: "Đã xác nhận",
  shipping: "Đang giao hàng",
  done: "Hoàn thành",
  cancelled: "Đã hủy",
};


// ==========================================
// TÊN PHƯƠNG THỨC THANH TOÁN
// ==========================================

const paymentMethodNames: Record<string, string> = {
  cod: "Thanh toán khi nhận hàng",
  payos: "Chuyển khoản payOS",
  sepay: "SePay",
};


// ==========================================
// TÊN TRẠNG THÁI THANH TOÁN
// ==========================================

const paymentStatusNames: Record<string, string> = {
  unpaid: "Chưa thanh toán",
  paid: "Đã thanh toán",
  refund_required: "Cần hoàn tiền",
  refunded: "Đã hoàn tiền",
};


// ==========================================
// COMPONENT TRANG XÁC NHẬN ĐƠN HÀNG
// ==========================================

export default function OrderSuccessPage() {

  // Lấy ID đơn hàng từ URL
  const { id } = useParams();

  // State lưu thông tin đơn hàng
  const [result, setResult] =
    useState<OrderResult | null>(null);


  // ==========================================
  // 1. ĐỒNG BỘ THÔNG TIN THANH TOÁN
  // ==========================================

  // Phải khai báo Hook trước các câu lệnh return
  const handlePaymentUpdate = useCallback(
    (order: Order) => {

      setResult((previous) => {

        // Không ghi đè dữ liệu nếu đã chuyển đơn hàng
        if (previous?.id !== id) {
          return previous;
        }

        return {
          id,
          order,
        };

      });

    },
    [id]
  );


  // ==========================================
  // 2. GỌI API LẤY CHI TIẾT ĐƠN HÀNG
  // ==========================================

  useEffect(() => {

    // Kiểm soát kết quả bất đồng bộ
    let active = true;

    // Gọi API lấy chi tiết đơn hàng
    getOrderById(Number(id))

      // Lưu thông tin đơn hàng
      .then((order) => {

        if (active) {

          setResult({
            id,
            order,
          });

        }

      })

      // Xử lý lỗi từ Backend
      .catch((err) => {

        if (active) {

          setResult({
            id,
            error: getErrorMessage(err),
          });

        }

      });

    // Cleanup khi chuyển trang
    return () => {

      active = false;

    };

  }, [id]);


  // ==========================================
  // 3. KIỂM TRA TRẠNG THÁI TẢI
  // ==========================================

  if (!result || result.id !== id) {

    return (
      <p className="container status">
        Đang tải thông tin đơn hàng...
      </p>
    );

  }


  // ==========================================
  // 4. KIỂM TRA LỖI
  // ==========================================

  if (result.error || !result.order) {

    return (
      <div className="container status">

        <p className="error">
          {result.error || "Không tìm thấy đơn hàng"}
        </p>

        <Link to="/">
          ← Về trang chủ
        </Link>

      </div>
    );

  }


  // ==========================================
  // 5. XÁC ĐỊNH TRẠNG THÁI ĐƠN HÀNG
  // ==========================================

  // Lấy dữ liệu đơn hàng
  const order = result.order;

  // Kiểm tra thanh toán bằng payOS
  const isPayOS =
    order.paymentMethod === "payos";

  // Kiểm tra đơn hàng đã hủy
  const isCancelled =
    order.status === "cancelled";

  // Kiểm tra đơn hàng đang chờ thanh toán
  const isWaitingPayment =
    isPayOS && order.paymentStatus === "unpaid";

  // Kiểm tra đơn cần đối soát
  const needsRefund =
    order.paymentStatus === "refund_required";

  // Xác định nội dung thông báo
  const title = isCancelled
    ? "Đơn hàng đã hủy"
    : needsRefund
      ? "Đơn hàng cần đối soát"
      : isWaitingPayment
        ? "Đơn hàng đang chờ thanh toán"
        : "Đặt hàng thành công!";

  // Xác định biểu tượng trạng thái
  const icon = isCancelled
    ? "×"
    : isWaitingPayment || needsRefund
      ? "◷"
      : "✓";

  // Xác định class CSS
  const iconClass = isCancelled
    ? "pxh-payment-icon-error"
    : isWaitingPayment || needsRefund
      ? "pxh-payment-icon-waiting"
      : "success-icon";


  // ==========================================
  // 6. HIỂN THỊ GIAO DIỆN
  // ==========================================

  return (
    <div className="container order-success">

      {/* Thông báo trạng thái đơn hàng */}
      <div className="success-heading">

        {/* Biểu tượng trạng thái */}
        <div className={iconClass}>
          {icon}
        </div>

        {/* Tiêu đề */}
        <h1>{title}</h1>

        {/* Thông báo theo trạng thái */}
        <p>
          {isCancelled
            ? "Đơn hàng của bạn đã bị hủy."
            : needsRefund
              ? "Đơn hàng đang cần được kiểm tra và đối soát."
              : isWaitingPayment
                ? "Vui lòng hoàn tất thanh toán cho đơn hàng."
                : "Cảm ơn bạn đã mua sắm tại Shop PXH."}
        </p>

      </div>


      {/* ==========================================
          7. KHUNG THANH TOÁN PAYOS
      ========================================== */}

      {/* Đặt bên ngoài success-heading */}
      {isPayOS && (

        <PayOSPayment
          order={order}
          onUpdate={handlePaymentUpdate}
        />

      )}


      {/* ==========================================
          8. THÔNG TIN ĐƠN HÀNG
      ========================================== */}

      <section className="order-info">

        <h2>Thông tin đơn hàng</h2>

        {/* Mã đơn hàng */}
        <p>
          Mã đơn hàng: <strong>#{order.id}</strong>
        </p>

        {/* Ngày đặt hàng */}
        <p>
          Ngày đặt:{" "}
          {new Date(order.createdAt)
            .toLocaleString("vi-VN")}
        </p>

        {/* Trạng thái đơn hàng */}
        <p>
          Trạng thái:{" "}
          <strong>
            {statusNames[order.status] || order.status}
          </strong>
        </p>

        {/* Họ tên người nhận */}
        <p>
          Người nhận: {order.customerName}
        </p>

        {/* Số điện thoại */}
        <p>
          Số điện thoại: {order.phone}
        </p>

        {/* Địa chỉ giao hàng */}
        <p>
          Địa chỉ: {order.address}
        </p>

        {/* Phương thức thanh toán */}
        <p>
          Phương thức thanh toán:{" "}
          <strong>
            {
              paymentMethodNames[order.paymentMethod]
              ?? order.paymentMethod
            }
          </strong>
        </p>

        {/* Trạng thái thanh toán */}
        <p>
          Trạng thái thanh toán:{" "}

          <strong
            style={{
              color:
                order.paymentStatus === "paid"
                  ? "#16a34a"
                  : needsRefund
                    ? "#dc2626"
                    : order.paymentStatus === "refunded"
                      ? "#2563eb"
                      : "#ca8a04",
            }}
          >
            {
              paymentStatusNames[order.paymentStatus]
              ?? order.paymentStatus
            }
          </strong>

        </p>

      </section>


      {/* ==========================================
          9. CHI TIẾT SẢN PHẨM
      ========================================== */}

      <section className="order-info">

        <h2>Chi tiết đơn hàng</h2>

        <div className="order-table-wrapper">

          <table className="order-table">

            {/* Tiêu đề bảng */}
            <thead>

              <tr>
                <th>Sản phẩm</th>
                <th>Đơn giá</th>
                <th>Số lượng</th>
                <th>Thành tiền</th>
              </tr>

            </thead>

            {/* Danh sách sản phẩm */}
            <tbody>

              {order.items.map((item) => (

                <tr key={item.productId}>

                  {/* Tên sản phẩm */}
                  <td>{item.name}</td>

                  {/* Đơn giá tại thời điểm đặt */}
                  <td>
                    {formatPrice(item.unitPrice)}
                  </td>

                  {/* Số lượng */}
                  <td>{item.quantity}</td>

                  {/* Thành tiền */}
                  <td>
                    {formatPrice(
                      item.unitPrice * item.quantity
                    )}
                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

        {/* Tổng tiền đơn hàng */}
        <p className="order-total">

          Tổng thanh toán

          <strong>
            {formatPrice(order.total)}
          </strong>

        </p>

      </section>


      {/* ==========================================
          10. CÁC NÚT ĐIỀU HƯỚNG
      ========================================== */}

      <div className="success-actions">

        {/* Quay về trang chủ */}
        <Link className="btn" to="/">
          Tiếp tục mua sắm
        </Link>

        {/* Xem lịch sử đơn hàng */}
        <Link
          className="pxh-payment-secondary"
          to="/my-orders"
        >
          Xem đơn hàng của tôi
        </Link>

      </div>

    </div>
  );
}