// Import Hook React
import {
  useEffect,
  useState,
  useCallback,
} from "react";

// Import công cụ điều hướng
import { Link, useParams } from "react-router";

// Import kiểu dữ liệu đơn hàng
import type { Order } from "../types/api";

// Import API lấy chi tiết đơn hàng
import { getOrderById } from "../services/orderService";

// Import hàm hỗ trợ
import { getErrorMessage } from "../services/api";
import { formatPrice } from "../utils/format";

// Import component thanh toán payOS
import PayOSPayment from "../components/PayOSPayment";

// Import component ảnh sản phẩm
import OrderItemImage
  from "../components/account/OrderItemImage";

// Import CSS
import "../styles/payment.css";
import "../styles/order-detail.css";
import "../styles/order-success.css";

// ==========================================
// 1. KIỂU DỮ LIỆU
// ==========================================

type OrderResult = {
  id: string | undefined;
  order?: Order;
  error?: string;
};

// ==========================================
// 2. TÊN TRẠNG THÁI ĐƠN HÀNG
// ==========================================

const statusNames: Record<string, string> = {
  pending: "Chờ xác nhận",
  confirmed: "Đã xác nhận",
  shipping: "Đang giao hàng",
  done: "Hoàn thành",
  cancelled: "Đã hủy",
};

// ==========================================
// 3. PHƯƠNG THỨC THANH TOÁN
// ==========================================

const paymentMethodNames: Record<string, string> = {
  cod: "Thanh toán khi nhận hàng",
  payos: "Chuyển khoản payOS",
  sepay: "SePay",
};

// ==========================================
// 4. TRẠNG THÁI THANH TOÁN
// ==========================================

const paymentStatusNames: Record<string, string> = {
  unpaid: "Chưa thanh toán",
  paid: "Đã thanh toán",
  refund_required: "Cần hoàn tiền",
  refunded: "Đã hoàn tiền",
};

// ==========================================
// 5. COMPONENT KẾT QUẢ ĐƠN HÀNG
// ==========================================

export default function OrderSuccessPage() {

  const { id } = useParams();

  const [result, setResult] =
    useState<OrderResult | null>(null);

  // Đồng bộ thông tin sau khi kiểm tra thanh toán
  const handlePaymentUpdate = useCallback(

    (order: Order) => {

      setResult((previous) => {

        // Không ghi đè khi đã chuyển đơn hàng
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
  // 6. TẢI THÔNG TIN ĐƠN HÀNG
  // ==========================================

  useEffect(() => {

    let active = true;

    getOrderById(Number(id))

      .then((order) => {

        if (active) {

          setResult({
            id,
            order,
          });

        }

      })

      .catch((err) => {

        if (active) {

          setResult({
            id,
            error: getErrorMessage(err),
          });

        }

      });

    return () => {

      active = false;

    };

  }, [id]);

  // ==========================================
  // 7. TRẠNG THÁI ĐANG TẢI
  // ==========================================

  if (!result || result.id !== id) {

    return (

      <div className="container pxh-result-page">

        <div className="pxh-result-loading">
          Đang tải thông tin đơn hàng...
        </div>

      </div>

    );

  }

  // ==========================================
  // 8. XỬ LÝ LỖI
  // ==========================================

  if (result.error || !result.order) {

    return (

      <div className="container pxh-result-page">

        <section className="pxh-result-hero">

          <div className="pxh-result-icon cancelled">
            ×
          </div>

          <h1>Không tìm thấy đơn hàng</h1>

          <p>
            {result.error || "Đơn hàng không tồn tại"}
          </p>

          <Link
            className="pxh-result-primary"
            to="/"
          >
            Về trang chủ
          </Link>

        </section>

      </div>

    );

  }

  // ==========================================
  // 9. XÁC ĐỊNH TRẠNG THÁI
  // ==========================================

  const order = result.order;

  const isPayOS =
    order.paymentMethod === "payos";

  const isCancelled =
    order.status === "cancelled";

  const isWaitingPayment =
    !isCancelled &&
    isPayOS &&
    order.paymentStatus === "unpaid";

  const needsRefund =
    order.paymentStatus === "refund_required";

  const isRefunded =
    order.paymentStatus === "refunded";

  const needsReview =
    order.payosStatus === "review";

  // Kiểm tra giao dịch có cần xử lý không
  const hasPaymentIssue =
    needsRefund || needsReview;

  // Xác định màu giao diện
  const variant = isCancelled

    ? "cancelled"

    : isWaitingPayment || hasPaymentIssue

      ? "waiting"

      : "success";

  // Tiêu đề trang
  const title = isCancelled

    ? "Đơn hàng đã hủy"

    : hasPaymentIssue

      ? "Đơn hàng cần đối soát"

      : isWaitingPayment

        ? "Đơn hàng đang chờ thanh toán"

        : "Đặt hàng thành công!";

  // Nội dung thông báo
  const description = isCancelled

    ? needsRefund

      ? "Đơn hàng đã hủy và đang chờ xử lý hoàn tiền."

      : isRefunded

        ? "Đơn hàng đã hủy và đã được ghi nhận hoàn tiền."

        : needsReview

          ? "Đơn hàng đã hủy, giao dịch cần được đối soát."

          : "Đơn hàng của bạn đã được hủy."

    : hasPaymentIssue

      ? "Giao dịch đang cần được kiểm tra và xử lý."

      : isWaitingPayment

        ? "Vui lòng hoàn tất thanh toán để xử lý đơn hàng."

        : "Cảm ơn bạn đã mua sắm tại Shop PXH.";

  // Biểu tượng trạng thái
  const icon = isCancelled

    ? "×"

    : isWaitingPayment || hasPaymentIssue

      ? "◷"

      : "✓";

  // Tổng số lượng sản phẩm
  const itemCount = order.items.reduce(

    (total, item) => total + item.quantity,

    0

  );

  // ==========================================
  // 10. HIỂN THỊ GIAO DIỆN
  // ==========================================

  return (

    <div className="container pxh-result-page">

      {/* Đường dẫn điều hướng */}
      <div className="pxh-result-breadcrumb">

        <Link to="/">Trang chủ</Link>

        <span>/</span>

        <Link to="/my-orders">
          Đơn hàng của tôi
        </Link>

        <span>/</span>

        <span>#{order.id}</span>

      </div>

      {/* ====================================
          THÔNG BÁO TRẠNG THÁI ĐƠN HÀNG
          ==================================== */}

      <section className={`pxh-result-hero ${variant}`}>

        <div className={`pxh-result-icon ${variant}`}>
          {icon}
        </div>

        <h1>{title}</h1>

        <p>{description}</p>

        <span
          className={
            `pxh-result-badge ${order.status}`
          }
        >
          {statusNames[order.status] ?? order.status}
        </span>

        <div className="pxh-result-reference">

          <span>
            Mã đơn hàng: <strong>#{order.id}</strong>
          </span>

          <span className="pxh-result-dot">•</span>

          <span>
            {new Date(order.createdAt)
              .toLocaleString("vi-VN")}
          </span>

        </div>

      </section>

      {/* ====================================
          KHUNG THANH TOÁN PAYOS
          ==================================== */}

      {/* Chỉ hiện khi còn chờ thanh toán */}
      {isWaitingPayment && order.status === "pending" && (

        <div className="pxh-result-payment-panel">

          <PayOSPayment

            order={order}

            onUpdate={handlePaymentUpdate}

          />

        </div>

      )}

      {/* ====================================
          DANH SÁCH SẢN PHẨM
          ==================================== */}

      <section className="pxh-result-card">

        <div className="pxh-result-card-heading">

          <h2>📦 Sản phẩm đã đặt</h2>

          <span>{itemCount} sản phẩm</span>

        </div>

        <div className="pxh-result-table-wrapper">

          <table className="pxh-result-table">

            <thead>

              <tr>
                <th>Sản phẩm</th>
                <th>Đơn giá</th>
                <th>Số lượng</th>
                <th>Thành tiền</th>
              </tr>

            </thead>

            <tbody>

              {order.items.map((item) => (

                <tr key={item.productId}>

                  <td>

                    <div className="pxh-result-product">

                      <OrderItemImage
                        image={item.image}
                        name={item.name}
                      />

                      <strong>
                        {item.name}
                      </strong>

                    </div>

                  </td>

                  <td>
                    {formatPrice(item.unitPrice)}
                  </td>

                  <td>{item.quantity}</td>

                  <td className="pxh-result-item-total">

                    {formatPrice(
                      item.unitPrice * item.quantity
                    )}

                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

        {/* Tổng giá trị đơn hàng */}
        <div className="pxh-result-total">

          <span>
            {isCancelled
              ? "Giá trị đơn hàng"
              : "Tổng thanh toán"}
          </span>

          <strong>
            {formatPrice(order.total)}
          </strong>

        </div>

      </section>

      {/* ====================================
          THÔNG TIN GIAO HÀNG VÀ THANH TOÁN
          ==================================== */}

      <div className="pxh-result-grid">

        {/* Thông tin giao hàng */}
        <section className="pxh-result-card">

          <div className="pxh-result-card-heading">

            <h2>🚚 Thông tin giao hàng</h2>

          </div>

          <dl className="pxh-result-details">

            <div>

              <dt>Người nhận</dt>

              <dd>{order.customerName}</dd>

            </div>

            <div>

              <dt>Số điện thoại</dt>

              <dd>
                {order.phone || "Chưa cung cấp"}
              </dd>

            </div>

            <div>

              <dt>Địa chỉ giao hàng</dt>

              <dd>
                {order.address || "Chưa cung cấp"}
              </dd>

            </div>

          </dl>

        </section>

        {/* Thông tin thanh toán */}
        <section className="pxh-result-card">

          <div className="pxh-result-card-heading">

            <h2>💳 Thông tin thanh toán</h2>

          </div>

          <dl className="pxh-result-details">

            <div>

              <dt>Phương thức thanh toán</dt>

              <dd>

                {paymentMethodNames[
                  order.paymentMethod
                ] ?? order.paymentMethod}

              </dd>

            </div>

            <div>

              <dt>Trạng thái thanh toán</dt>

              <dd>

                <span
                  className={
                    `pxh-result-badge ${order.paymentStatus}`
                  }
                >

                  {paymentStatusNames[
                    order.paymentStatus
                  ] ?? order.paymentStatus}

                </span>

              </dd>

            </div>

            {isPayOS &&
             order.paymentAmountReceived != null && (

              <div>

                <dt>Số tiền đã nhận</dt>

                <dd className="pxh-result-received">

                  {formatPrice(
                    order.paymentAmountReceived
                  )}

                </dd>

              </div>

            )}

          </dl>

          {/* Thông báo cho đơn đã hủy */}
          {isCancelled && (

            <div className="pxh-result-notice">

              {hasPaymentIssue

                ? "Vui lòng liên hệ cửa hàng để được hỗ trợ đối soát và hoàn tiền nếu cần."

                : isRefunded

                  ? "Đơn hàng đã được ghi nhận hoàn tiền."

                  : "Đơn hàng đã hủy, bạn không cần thanh toán thêm."}

            </div>

          )}

        </section>

      </div>

      {/* ====================================
          NÚT ĐIỀU HƯỚNG
          ==================================== */}

      <div className="pxh-result-actions">

        <Link
          className="pxh-result-secondary"
          to="/my-orders"
        >

          Xem đơn hàng của tôi

        </Link>

        <Link
          className="pxh-result-primary"
          to="/"
        >

          Tiếp tục mua sắm

        </Link>

      </div>

    </div>

  );

}