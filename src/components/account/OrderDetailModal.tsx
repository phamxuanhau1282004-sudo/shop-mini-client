
// Import Hook React
import {
  useEffect,
  useState,
  useRef,
} from "react";

// Import công cụ điều hướng
import { Link } from "react-router";

// Import kiểu dữ liệu
import type { Order } from "../../types/api";

import type {
  OrderSummary,
} from "../../services/orderService";

// Import API chi tiết đơn hàng
import {
  getOrderById,
} from "../../services/orderService";

// Import hàm xử lý lỗi
import { getErrorMessage } from "../../services/api";

// Import hàm định dạng tiền
import { formatPrice } from "../../utils/format";

// Import trạng thái đơn hàng
import {
  ORDER_STATUS_LABELS,
} from "../../utils/orderStatus";

// Import thông tin thanh toán
import {
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
  canResumePayment,
  isPaymentExpired,
  needsPaymentReview,
} from "../../utils/paymentStatus";

// Import component ảnh sản phẩm
import OrderItemImage from "./OrderItemImage";

// Import CSS mới
import "../../styles/order-detail.css";

// ==========================================
// 1. KHAI BÁO PROPS
// ==========================================

type Props = {

  // Mã đơn hàng cần hiển thị
  orderId: number;

  // Hàm đóng Popup
  onClose: () => void;

};

// ==========================================
// 2. COMPONENT POPUP CHI TIẾT
// ==========================================

export default function OrderDetailModal({
  orderId,
  onClose,
}: Props) {

  // Tham chiếu đến thẻ dialog
  const dialogRef =
    useRef<HTMLDialogElement>(null);

  // Lưu thông tin đơn hàng
  const [order, setOrder] =
    useState<Order | null>(null);

  // Trạng thái đang tải
  const [loading, setLoading] =
    useState(true);

  // Thông báo lỗi
  const [error, setError] =
    useState("");

  // Quản lý tải lại dữ liệu
  const [retryVersion, setRetryVersion] =
    useState(0);

  // Thời gian hiện tại
  const [now, setNow] = useState(
    () => Math.floor(Date.now() / 1000)
  );

  // ==========================================
  // 3. MỞ POPUP
  // ==========================================

  useEffect(() => {

    // Lấy phần tử dialog
    const dialog = dialogRef.current;

    // Hiển thị Modal ở giữa màn hình
    if (dialog && !dialog.open) {

      dialog.showModal();

    }

    // Cleanup khi đóng component
    return () => {

      if (dialog?.open) {

        dialog.close();

      }

    };

  }, []);

  // ==========================================
  // 4. GỌI API LẤY CHI TIẾT ĐƠN HÀNG
  // ==========================================

  useEffect(() => {

    // Kiểm soát kết quả bất đồng bộ
    let active = true;

    getOrderById(orderId)

      // Lưu thông tin đơn hàng
      .then((data) => {

        if (active) {

          setOrder(data);
          setError("");

        }

      })

      // Xử lý lỗi
      .catch((err) => {

        if (active) {

          setOrder(null);

          setError(getErrorMessage(err));

        }

      })

      // Kết thúc quá trình tải
      .finally(() => {

        if (active) {

          setLoading(false);

        }

      });

    // Cleanup khi đóng Popup
    return () => {

      active = false;

    };

  }, [orderId, retryVersion]);

  // ==========================================
  // 5. CẬP NHẬT THỜI GIAN
  // ==========================================

  useEffect(() => {

    const timer = window.setInterval(() => {

      setNow(
        Math.floor(Date.now() / 1000)
      );

    }, 1000);

    // Dừng đồng hồ khi đóng Popup
    return () => {

      window.clearInterval(timer);

    };

  }, []);

  // ==========================================
  // 6. TẢI LẠI THÔNG TIN ĐƠN HÀNG
  // ==========================================

  const handleRetry = () => {

    if (loading) return;

    setError("");
    setLoading(true);

    setRetryVersion(
      (previous) => previous + 1
    );

  };

  // ==========================================
  // 7. TÍNH TOÁN THÔNG TIN THANH TOÁN
  // ==========================================

  // Chuẩn hóa dữ liệu để tái sử dụng
  // các hàm trong paymentStatus.ts
  const paymentOrder: OrderSummary | null =
    order
      ? {

          ...order,

          payosStatus:
            order.payosStatus ?? null,

          paymentExpiresAt:
            order.paymentExpiresAt ?? null,

          paymentAmountReceived:
            order.paymentAmountReceived ?? null,

        }
      : null;

  // Kiểm tra có thể thanh toán tiếp không
  const canPay =
    paymentOrder !== null &&
    canResumePayment(paymentOrder, now);

  // Kiểm tra hết thời gian
  const expired =
    paymentOrder !== null &&
    isPaymentExpired(paymentOrder, now);

  // Kiểm tra giao dịch cần đối soát
  const needsReview =
    paymentOrder !== null &&
    needsPaymentReview(paymentOrder);

  // Tổng số lượng sản phẩm
  const totalQuantity =
    order?.items.reduce(
      (sum, item) => sum + item.quantity,
      0
    ) ?? 0;

  // ==========================================
  // 8. HIỂN THỊ POPUP
  // ==========================================

  return (

    <dialog

      ref={dialogRef}

      className="pxh-detail-dialog"

      aria-labelledby={`order-detail-${orderId}`}

      // Đóng Popup bằng phím Escape
      onCancel={(e) => {

        e.preventDefault();

        onClose();

      }}

      // Đóng Popup khi bấm vùng nền bên ngoài
      onClick={(e) => {

        if (e.target === e.currentTarget) {

          onClose();

        }

      }}

    >

      {/* =====================================
          9. TIÊU ĐỀ POPUP
      ====================================== */}

      <header className="pxh-detail-header">

        <div>

          <h2 id={`order-detail-${orderId}`}>

            Chi tiết đơn hàng #{orderId}

          </h2>

          {order && (

            <p>

              Ngày đặt:{" "}

              {new Date(order.createdAt)
                .toLocaleString("vi-VN")}

            </p>

          )}

        </div>

        {/* Nút đóng */}
        <button

          type="button"

          className="pxh-detail-close"

          aria-label="Đóng chi tiết đơn hàng"

          onClick={onClose}

        >

          ×

        </button>

      </header>

      {/* =====================================
          10. NỘI DUNG POPUP
      ====================================== */}

      <div className="pxh-detail-body">

        {/* Đang tải */}
        {loading && (

          <div className="pxh-detail-loading">

            Đang tải thông tin đơn hàng...

          </div>

        )}

        {/* Thông báo lỗi */}
        {!loading && error && (

          <div className="pxh-account-error">

            <p>{error}</p>

            <button

              type="button"

              className="pxh-view-order"

              onClick={handleRetry}

            >

              Thử lại

            </button>

          </div>

        )}

        {/* Thông tin đơn hàng */}
        {!loading && !error && order && (

          <>

            {/* =================================
                11. GIAO HÀNG VÀ THANH TOÁN
            ================================== */}

            <div className="pxh-detail-info-grid">

              {/* Cột trái: Giao hàng */}
              <section className="pxh-detail-info-card">

                <h3>🚚 Thông tin giao hàng</h3>

                <div className="pxh-detail-info-field">

                  <span>Trạng thái đơn hàng</span>

                  <div>

                    <span
                      className={
                        `pxh-order-badge pxh-status-${order.status}`
                      }
                    >

                      {ORDER_STATUS_LABELS[
                        order.status as keyof typeof ORDER_STATUS_LABELS
                      ] ?? order.status}

                    </span>

                  </div>

                </div>

                <div className="pxh-detail-info-field">

                  <span>Người nhận</span>

                  <strong>
                    {order.customerName}
                  </strong>

                </div>

                <div className="pxh-detail-info-field">

                  <span>Số điện thoại</span>

                  <strong>{order.phone}</strong>

                </div>

                <div className="pxh-detail-info-field">

                  <span>Địa chỉ giao hàng</span>

                  <strong>{order.address}</strong>

                </div>

              </section>

              {/* Cột phải: Thanh toán */}
              <section className="pxh-detail-info-card">

                <h3>💳 Thông tin thanh toán</h3>

                <div className="pxh-detail-info-field">

                  <span>Phương thức thanh toán</span>

                  <strong>

                    {PAYMENT_METHOD_LABELS[
                      order.paymentMethod
                    ] ?? order.paymentMethod}

                  </strong>

                </div>

                <div className="pxh-detail-info-field">

                  <span>Trạng thái thanh toán</span>

                  <div>

                    <span
                      className={
                        `pxh-order-badge pxh-pay-status-${order.paymentStatus}`
                      }
                    >

                      {PAYMENT_STATUS_LABELS[
                        order.paymentStatus
                      ] ?? order.paymentStatus}

                    </span>

                  </div>

                </div>

                {/* Thông tin giao dịch payOS */}
                {order.paymentMethod === "payos" && (

                  <>

                    {order.paymentAmountReceived != null && (

                      <div className="pxh-detail-info-field">

                        <span>Số tiền đã nhận</span>

                        <strong>

                          {formatPrice(
                            order.paymentAmountReceived
                          )}

                        </strong>

                      </div>

                    )}

                    {/* Thời hạn thanh toán */}
                    {order.status === "pending" &&
                      order.paymentStatus === "unpaid" &&
                      order.paymentExpiresAt != null && (

                        <div className="pxh-detail-info-field">

                          <span>Hạn thanh toán</span>

                          <strong>

                            {new Date(
                              order.paymentExpiresAt * 1000
                            ).toLocaleString("vi-VN")}

                          </strong>

                        </div>

                    )}

                  </>

                )}

                {/* Thông báo quá hạn */}
                {expired &&
                  order.status === "pending" && (

                    <div className="pxh-detail-warning">

                      Đã hết thời gian thanh toán.

                    </div>

                )}

                {/* Thông báo đối soát */}
                {needsReview && (

                  <div className="pxh-detail-warning">

                    Giao dịch cần được đối soát.
                    Vui lòng không chuyển thêm tiền.

                  </div>

                )}

                {/* Thông báo hoàn tiền */}
                {order.paymentStatus === "refund_required" && (

                  <div className="pxh-detail-warning">

                    Đơn hàng đang cần được xử lý hoàn tiền.

                  </div>

                )}

              </section>

            </div>

            {/* =================================
                12. DANH SÁCH SẢN PHẨM
            ================================== */}

            <section className="pxh-detail-products">

              <div className="pxh-detail-section-heading">

                <h3>Sản phẩm đã đặt</h3>

                <span>
                  {totalQuantity} sản phẩm
                </span>

              </div>

              <div className="pxh-order-detail-table-wrapper">

                <table className="pxh-order-detail-table">

                  <thead>

                    <tr>

                      <th>Sản phẩm</th>

                      <th>Đơn giá</th>

                      <th>SL</th>

                      <th>Thành tiền</th>

                    </tr>

                  </thead>

                  <tbody>

                    {order.items.map((item, index) => (

                      <tr
                        key={`${item.productId}-${index}`}
                      >

                        {/* Ảnh và tên sản phẩm */}
                        <td>

                          <div className="pxh-order-product-cell">

                            <OrderItemImage

                              image={item.image}

                              name={item.name}

                            />

                            <strong>

                              {item.name}

                            </strong>

                          </div>

                        </td>

                        {/* Đơn giá lúc đặt hàng */}
                        <td>

                          {formatPrice(item.unitPrice)}

                        </td>

                        {/* Số lượng */}
                        <td>{item.quantity}</td>

                        {/* Thành tiền */}
                        <td>

                          <strong>

                            {formatPrice(
                              item.unitPrice *
                              item.quantity
                            )}

                          </strong>

                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>

            </section>

            {/* =================================
                13. TỔNG TIỀN
            ================================== */}

            <div className="pxh-detail-summary">

              <div className="pxh-detail-summary-row">

                <span>Tổng số lượng</span>

                <strong>

                  {totalQuantity} sản phẩm

                </strong>

              </div>

              <div className="pxh-detail-grand-total">

                <span>Tổng thanh toán</span>

                <strong>

                  {formatPrice(order.total)}

                </strong>

              </div>

            </div>

          </>

        )}

      </div>

      {/* =====================================
          14. CÁC NÚT CUỐI POPUP
      ====================================== */}

      <footer className="pxh-detail-footer">

        {/* Đóng Popup */}
        <button

          type="button"

          className="pxh-detail-secondary"

          onClick={onClose}

        >

          Đóng

        </button>

        {/* Thanh toán ngay */}
        {!loading && canPay && order && (

          <Link

            to={`/payment/${order.id}`}

            className="pxh-detail-primary"

            onClick={onClose}

          >

            Thanh toán ngay

          </Link>

        )}

        {/* Kiểm tra giao dịch quá hạn hoặc đối soát */}
        {!loading &&
          order &&
          !canPay &&
          order.paymentMethod === "payos" &&
          order.status === "pending" &&
          order.paymentStatus === "unpaid" &&
          (expired || needsReview) && (

            <Link

              to={`/payment/${order.id}`}

              className="pxh-detail-primary"

              onClick={onClose}

            >

              Kiểm tra thanh toán

            </Link>

        )}

      </footer>

    </dialog>

  );

}
