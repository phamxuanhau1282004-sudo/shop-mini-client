
// Import Hook React
import {
    useState,
    useEffect,
    useRef,
    useCallback,
  } from "react";
  
  // Import công cụ điều hướng
  import {
    Link,
    Navigate,
    useParams,
  } from "react-router";
  
  // Import thư viện tạo ảnh QR
  import { QRCodeSVG } from "qrcode.react";
  
  // Import kiểu dữ liệu
  import type {
    Order,
    PayOSPaymentInfo,
  } from "../types/api";
  
  // Import API đơn hàng
  import { getOrderById } from "../services/orderService";
  
  // Import API thanh toán
  import {
    createPaymentLink,
    syncPayment,
    cancelPayment,
  } from "../services/paymentService";
  
  // Import hàm tiện ích
  import { getErrorMessage } from "../services/api";
  import { formatPrice } from "../utils/format";
  import { getBankName } from "../utils/bank";
  
  // Import CSS
  import "../styles/payment-page.css";
  
  // ==========================================
  // 1. KIỂM TRA ĐƠN CÒN ĐƯỢC THANH TOÁN
  // ==========================================
  
  function canPay(order: Order) {
  
    return (
      order.paymentMethod === "payos" &&
      order.status === "pending" &&
      order.paymentStatus === "unpaid"
    );
  
  }
  
  // ==========================================
  // 2. ĐỊNH DẠNG ĐỒNG HỒ ĐẾM NGƯỢC
  // ==========================================
  
  function formatCountdown(seconds: number) {
  
    const remaining = Math.max(0, seconds);
  
    const minutes = Math.floor(remaining / 60);
  
    const secs = remaining % 60;
  
    return (
      String(minutes).padStart(2, "0") +
      ":" +
      String(secs).padStart(2, "0")
    );
  
  }
  
  // ==========================================
  // 3. KIỂM TRA LINK PAYOS DỰ PHÒNG
  // ==========================================
  
  function isValidPayOSUrl(value: string) {
  
    try {
  
      const url = new URL(value);
  
      return (
        url.origin === "https://pay.payos.vn" &&
        !url.username &&
        !url.password
      );
  
    } catch {
  
      return false;
  
    }
  
  }
  
  // ==========================================
  // 4. COMPONENT HIỂN THỊ THÔNG TIN
  // CÓ NÚT SAO CHÉP
  // ==========================================
  
  type CopyFieldProps = {
    label: string;
    value: string;
    displayValue?: string;
    highlight?: boolean;
  };
  
  function CopyField({
    label,
    value,
    displayValue,
    highlight = false,
  }: CopyFieldProps) {
  
    const [message, setMessage] = useState("");
  
    // Sao chép đúng dữ liệu chuyển khoản
    const handleCopy = async () => {
  
      try {
  
        await navigator.clipboard.writeText(value);
  
        setMessage("Đã sao chép");
  
      } catch {
  
        setMessage("Vui lòng sao chép thủ công");
  
      }
  
    };
  
    return (
      <div className="pxh-pay-field">
  
        <span className="pxh-pay-field-label">
          {label}
        </span>
  
        <div className="pxh-pay-field-row">
  
          <strong
            className={
              highlight
                ? "pxh-pay-amount-value"
                : ""
            }
          >
            {displayValue ?? value}
          </strong>
  
          <button
            type="button"
            className="pxh-pay-copy"
            onClick={handleCopy}
          >
            Sao chép
          </button>
  
        </div>
  
        {message && (
          <small
            className="pxh-pay-copy-message"
            role="status"
          >
            {message}
          </small>
        )}
  
      </div>
    );
  
  }
  
  // ==========================================
  // 5. COMPONENT TRANG THANH TOÁN
  // ==========================================
  
  function PaymentScreen({
    orderId,
  }: {
    orderId: number;
  }) {
  
    // Thông tin đơn hàng
    const [order, setOrder] =
      useState<Order | null>(null);
  
    // Thông tin QR
    const [payment, setPayment] =
      useState<PayOSPaymentInfo | null>(null);
  
    // Trạng thái tải dữ liệu
    const [loading, setLoading] =
      useState(true);
  
    // Thông báo lỗi tạo QR
    const [loadError, setLoadError] =
      useState("");
  
    // Thông báo lỗi kiểm tra hoặc hủy đơn
    const [actionError, setActionError] =
      useState("");
  
    // Trạng thái thao tác hiện tại
    const [busy, setBusy] =
      useState<"sync" | "cancel" | null>(null);
  
    // Dùng để tải lại thông tin thanh toán
    const [retryVersion, setRetryVersion] =
      useState(0);
  
    // Thời gian hiện tại
    const [now, setNow] = useState(
      () => Math.floor(Date.now() / 1000)
    );
  
    // Khóa ngăn nhiều request chạy đồng thời
    const requestLock = useRef(false);
  
    // Theo dõi component còn tồn tại
    const mounted = useRef(false);
  
    // ==========================================
    // 6. KIỂM SOÁT VÒNG ĐỜI COMPONENT
    // ==========================================
  
    useEffect(() => {
  
      mounted.current = true;
  
      return () => {
        mounted.current = false;
      };
  
    }, []);
  
    // ==========================================
    // 7. TỰ ĐỘNG TẢI ĐƠN HÀNG VÀ MÃ QR
    // ==========================================
  
    useEffect(() => {
  
      let active = true;
  
      const loadPayment = async () => {
  
        // Kiểm tra trước khi tạo giao dịch
        let currentOrder: Order;
  
        try {
  
          currentOrder =
            await getOrderById(orderId);
  
          if (!active) return;
  
          setOrder(currentOrder);
  
        } catch (err) {
  
          if (active) {
  
            setLoadError(getErrorMessage(err));
            setLoading(false);
  
          }
  
          return;
  
        }
  
        try {
  
          // Không tạo QR cho đơn đã thanh toán,
          // đã hủy hoặc không sử dụng payOS
          if (!canPay(currentOrder)) {
            return;
          }
  
          // Tạo hoặc lấy thông tin thanh toán cũ
          const info =
            await createPaymentLink(orderId);
  
          if (!active) return;
  
          // Kiểm tra số tiền trả về
          if (
            !Number.isSafeInteger(info.amount) ||
            info.amount <= 0 ||
            Number(currentOrder.total) !== info.amount ||
            !Number.isSafeInteger(info.expiresAt) ||
            info.expiresAt <= 0
          ) {
  
            throw new Error(
              "Thông tin thanh toán không hợp lệ"
            );
  
          }
  
          // Lưu thông tin QR
          setPayment(info);
  
        } catch (err) {
  
          if (!active) return;
  
          // Lưu lỗi tạo giao dịch
          setLoadError(getErrorMessage(err));
  
          // Có thể giao dịch vừa được thanh toán
          // hoặc vừa hết hạn trên payOS
          try {
  
            const updated =
              await syncPayment(orderId);
  
            if (active) {
              setOrder(updated);
            }
  
          } catch {
  
            // Giữ thông báo lỗi để khách thử lại
  
          }
  
        } finally {
  
          if (active) {
            setLoading(false);
          }
  
        }
  
      };
  
      void loadPayment();
  
      // Ngăn kết quả cũ cập nhật component
      return () => {
        active = false;
      };
  
    }, [orderId, retryVersion]);
  
    // ==========================================
    // 8. KIỂM TRA THANH TOÁN VÀ HỦY ĐƠN
    // ==========================================
  
    const runAction = useCallback(
      async (
        action: "sync" | "cancel"
      ) => {
  
        // Ngăn gửi nhiều request cùng lúc
        if (requestLock.current) return;
  
        requestLock.current = true;
  
        setBusy(action);
        setActionError("");
  
        try {
  
          const updated =
            action === "cancel"
              ? await cancelPayment(orderId)
              : await syncPayment(orderId);
  
          // Cập nhật bằng kết quả từ Backend
          if (mounted.current) {
            setOrder(updated);
          }
  
        } catch (err) {
  
          if (mounted.current) {
            setActionError(getErrorMessage(err));
          }
  
        } finally {
  
          requestLock.current = false;
  
          if (mounted.current) {
            setBusy(null);
          }
  
        }
  
      },
      [orderId]
    );
  
    // Chỉ kiểm tra đơn đang chờ thanh toán
    const shouldPoll =
      !loading &&
      order !== null &&
      canPay(order);
  
    // ==========================================
    // 9. TỰ ĐỘNG KIỂM TRA MỖI 10 GIÂY
    // ==========================================
  
    useEffect(() => {
  
      if (!shouldPoll) return;
  
      const timer = window.setInterval(() => {
  
        void runAction("sync");
  
      }, 10000);
  
      // Dừng kiểm tra khi chuyển trang
      return () => {
        window.clearInterval(timer);
      };
  
    }, [shouldPoll, runAction]);
  
    // ==========================================
    // 10. ĐỒNG HỒ ĐẾM NGƯỢC
    // ==========================================
  
    useEffect(() => {
  
      const timer = window.setInterval(() => {
  
        // Sử dụng thời gian thực thay vì trừ dần
        setNow(
          Math.floor(Date.now() / 1000)
        );
  
      }, 1000);
  
      return () => {
        window.clearInterval(timer);
      };
  
    }, []);
  
    // Thời gian còn lại của giao dịch
    const remaining = payment
      ? Math.max(0, payment.expiresAt - now)
      : 0;
  
    // Kiểm tra đã hết thời gian hay chưa
    const expired =
      payment !== null &&
      remaining === 0;
  
    // Số tiền thực tế đã nhận
    const amountReceived =
      Number(order?.paymentAmountReceived ?? 0);
  
    // Giao dịch đã nhận tiền nhưng chưa được
    // xác nhận thanh toán đầy đủ
    const needsReview =
      order?.paymentStatus === "unpaid" &&
      amountReceived > 0;
  
    // ==========================================
    // 11. TẢI LẠI MÃ QR
    // ==========================================
  
    const handleRetry = () => {
  
      if (busy || requestLock.current) return;
  
      // Tải lại thông tin trên cùng đơn hàng
      setLoading(true);
      setLoadError("");
      setActionError("");
      setPayment(null);
  
      setRetryVersion((prev) => prev + 1);
  
    };
  
    // ==========================================
    // 12. XÁC NHẬN HỦY ĐƠN
    // ==========================================
  
    const handleCancel = () => {
  
      if (busy || requestLock.current) return;
  
      if (
        !window.confirm(
          "Bạn có chắc chắn muốn hủy đơn hàng này không?"
        )
      ) {
        return;
      }
  
      void runAction("cancel");
  
    };
  
    // ==========================================
    // 13. TRẠNG THÁI ĐANG TẢI
    // ==========================================
  
    if (loading) {
  
      return (
        <div className="container pxh-pay-page">
  
          <div className="pxh-pay-loading">
            <span className="pxh-pay-spinner" />
            <h2>Đang lấy thông tin thanh toán...</h2>
            <p>Vui lòng chờ trong giây lát.</p>
          </div>
  
        </div>
      );
  
    }
  
    // ==========================================
    // 14. KHÔNG TÌM THẤY ĐƠN HÀNG
    // ==========================================
  
    if (!order) {
  
      return (
        <div className="container pxh-pay-page">
  
          <div className="pxh-pay-loading">
  
            <h2>Không thể tải đơn hàng</h2>
  
            <p className="pxh-pay-error">
              {loadError}
            </p>
  
            <button
              type="button"
              className="pxh-pay-primary"
              onClick={handleRetry}
            >
              Thử lại
            </button>
  
            <Link to="/my-orders">
              Quay về đơn hàng của tôi
            </Link>
  
          </div>
  
        </div>
      );
  
    }
  
    // ==========================================
    // 15. CHUYỂN TRANG KHI ĐƠN KẾT THÚC
    // ==========================================
  
    // Chỉ dựa trên trạng thái Backend trả về
    // Không dựa vào đồng hồ hay việc quét QR
  
    if (!canPay(order)) {
  
      return (
        <Navigate
          to={`/orders/${order.id}`}
          replace
        />
      );
  
    }
  
    // Kiểm tra đủ dữ liệu để hiển thị QR
    const hasQR = Boolean(
      payment?.qrCode &&
      payment?.accountNumber &&
      payment?.accountName &&
      payment?.bin &&
      payment?.description
    );
  
    // Kiểm tra giao dịch còn hiệu lực
    const showTransferInfo =
      payment !== null &&
      !expired &&
      !needsReview;
  
    // ==========================================
    // 16. HIỂN THỊ GIAO DIỆN THANH TOÁN
    // ==========================================
  
    return (
      <div className="container pxh-pay-page">
  
        {/* Đường dẫn điều hướng */}
        <div className="pxh-pay-breadcrumb">
  
          <Link to="/">Trang chủ</Link>
  
          <span>/</span>
  
          <Link to="/my-orders">
            Đơn hàng của tôi
          </Link>
  
          <span>/</span>
  
          <span>Thanh toán</span>
  
        </div>
  
        {/* Tiêu đề */}
        <div className="pxh-pay-heading">
  
          <div>
  
            <h1>
              Thanh toán đơn hàng #{order.id}
            </h1>
  
            <p>
              Chuyển khoản ngân hàng qua payOS
            </p>
  
          </div>
  
          <span className="pxh-pay-status">
            {needsReview
              ? "Cần đối soát"
              : expired
                ? "Đã hết thời gian"
                : "Chờ thanh toán"}
          </span>
  
        </div>
        
  
        {/* Khung thanh toán chính */}
        <section className="pxh-pay-card">
  
          {/* Tổng thanh toán */}
          <div className="pxh-pay-total">
  
            <span>Tổng thanh toán</span>
  
            <strong>
              {formatPrice(order.total)}
            </strong>
  
          </div>
  
          {/* =====================================
              THÔNG TIN QR VÀ CHUYỂN KHOẢN
          ====================================== */}
  
          {showTransferInfo && payment && hasQR && (
  
            <div className="pxh-pay-grid">
  
              {/* Cột trái: QR */}
              <div className="pxh-pay-qr-section">
  
                <h2>Quét mã QR thanh toán</h2>
  
                <p>
                  Mở ứng dụng ngân hàng để quét mã QR.
                </p>
  
                <div className="pxh-pay-qr-frame">
  
                  <QRCodeSVG
                    value={payment.qrCode!}
                    size={260}
                    level="M"
                    marginSize={4}
                    bgColor="#ffffff"
                    fgColor="#000000"
                    title="Mã QR chuyển khoản payOS"
                  />
  
                </div>
  
                {/* Nhãn phương thức thanh toán */}
                <div className="pxh-pay-brands">
  
                  <strong className="pxh-pay-vietqr">
                    VietQR
                  </strong>
  
                  <span>|</span>
  
                  <strong className="pxh-pay-payos">
                    payOS
                  </strong>
  
                </div>
  
                {/* Đồng hồ */}
                <div className="pxh-pay-countdown">
  
                  <span>
                    Thời gian thanh toán còn lại
                  </span>
  
                  <strong>
                    {formatCountdown(remaining)}
                  </strong>
  
                </div>
  
              </div>
  
              {/* Cột phải: Thông tin tài khoản */}
              <div className="pxh-pay-transfer">
  
                <h2>Thông tin chuyển khoản</h2>
  
                <div className="pxh-pay-transfer-box">
  
                  {/* Tên ngân hàng */}
                  <div className="pxh-pay-field">
  
                    <span className="pxh-pay-field-label">
                      Ngân hàng
                    </span>
  
                    <strong>
                      {getBankName(payment.bin)}
                    </strong>
  
                  </div>
  
                  {/* Chủ tài khoản */}
                  <div className="pxh-pay-field">
  
                    <span className="pxh-pay-field-label">
                      Chủ tài khoản
                    </span>
  
                    <strong>
                      {payment.accountName}
                    </strong>
  
                  </div>
  
                  {/* Số tài khoản */}
                  <CopyField
                    label="Số tài khoản"
                    value={payment.accountNumber!}
                  />
  
                  {/* Số tiền */}
                  <CopyField
                    label="Số tiền chuyển khoản"
                    value={String(payment.amount)}
                    displayValue={
                      formatPrice(payment.amount)
                    }
                    highlight
                  />
  
                  {/* Nội dung chuyển khoản */}
                  <CopyField
                    label="Nội dung chuyển khoản"
                    value={payment.description!}
                  />
  
                </div>
  
                {/* Hướng dẫn */}
                <div className="pxh-pay-notice">
  
                  Vui lòng chuyển đúng số tiền và
                  nội dung để hệ thống tự động xác nhận.
  
                </div>
  
              </div>
  
            </div>
  
          )}
  
          {/* =====================================
              GIAO DỊCH CŨ KHÔNG CÓ DỮ LIỆU QR
          ====================================== */}
  
          {showTransferInfo && payment && !hasQR && (
  
            <div className="pxh-pay-notice">
  
              <p>
                Giao dịch này chưa có dữ liệu QR
                lưu trên Shop PXH.
              </p>
  
              {isValidPayOSUrl(payment.checkoutUrl) && (
  
                <a
                  href={payment.checkoutUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pxh-pay-primary"
                >
                  Mở trang thanh toán payOS
                </a>
  
              )}
  
              <p>
                Thời gian còn lại:{" "}
                <strong>
                  {formatCountdown(remaining)}
                </strong>
              </p>
  
            </div>
  
          )}
  
          {/* =====================================
              THÔNG BÁO HẾT THỜI GIAN
          ====================================== */}
  
          {expired && (
  
            <div className="pxh-pay-expired">
  
              <strong>
                Đã hết thời gian thanh toán
              </strong>
  
              <p>
                Không chuyển thêm tiền.
                Hệ thống đang kiểm tra kết quả giao dịch.
              </p>
  
            </div>
  
          )}
  
          {/* Giao dịch cần đối soát */}
          {needsReview && (
  
            <div className="pxh-pay-expired">
  
              <strong>
                Giao dịch cần được đối soát
              </strong>
  
              <p>
                Số tiền đã nhận:{" "}
                {formatPrice(amountReceived)}.
                Vui lòng không chuyển thêm tiền
                cho đến khi giao dịch được kiểm tra.
              </p>
  
            </div>
  
          )}
  
          {/* Thông báo lỗi tạo QR */}
          {loadError && !payment && !needsReview && (
  
            <div className="pxh-pay-error">
  
              <p>{loadError}</p>
  
              <button
                type="button"
                className="pxh-pay-secondary"
                disabled={busy !== null}
                onClick={handleRetry}
              >
                Thử tải lại QR
              </button>
  
            </div>
  
          )}
  
          {/* Trạng thái kiểm tra thanh toán */}
          <div
            className="pxh-pay-waiting"
            role="status"
          >
  
            <span className="pxh-pay-spinner" />
  
            <span>
              {busy === "cancel"
                ? "Đang hủy đơn hàng..."
                : busy === "sync"
                  ? "Đang kiểm tra giao dịch..."
                  : "Đang chờ xác nhận từ ngân hàng. Hệ thống kiểm tra mỗi 10 giây."}
            </span>
  
          </div>
  
          {/* Lỗi kiểm tra thanh toán */}
          {actionError && (
  
            <p
              className="pxh-pay-error"
              role="alert"
            >
  
              {actionError}
  
            </p>
  
          )}
  
          {/* Nút thao tác */}
          <div className="pxh-pay-actions">
  
            <button
              type="button"
              className="pxh-pay-cancel"
              disabled={busy !== null}
              onClick={handleCancel}
            >
  
              {busy === "cancel"
                ? "Đang hủy..."
                : "Hủy đơn hàng"}
  
            </button>
  
            <button
              type="button"
              className="pxh-pay-primary"
              disabled={busy !== null}
              onClick={() => {
                void runAction("sync");
              }}
            >
  
              {busy === "sync"
                ? "Đang kiểm tra..."
                : "Kiểm tra thanh toán"}
  
            </button>
  
          </div>
  
          {/* Hướng dẫn tự động chuyển trang */}
          <p className="pxh-pay-footer-note">
  
            Trang sẽ tự động chuyển khi hệ thống
            xác nhận đơn hàng đã thanh toán.
  
          </p>
  
        </section>
  
        {/* Quay về lịch sử đơn hàng */}
        <div className="pxh-pay-back">
  
          <Link to="/my-orders">
            Quay về đơn hàng của tôi
          </Link>
  
        </div>
  
      </div>
    );
  
  }
  
  // ==========================================
  // 17. COMPONENT ROUTE THANH TOÁN
  // ==========================================
  
  export default function PaymentPage() {
  
    // Lấy ID từ URL
    const { id } = useParams();
  
    const orderId = Number(id);
  
    // Kiểm tra ID hợp lệ
    if (
      !id ||
      !/^\d+$/.test(id) ||
      !Number.isSafeInteger(orderId) ||
      orderId <= 0
    ) {
  
      return (
        <div className="container status">
  
          <p>Mã đơn hàng không hợp lệ.</p>
  
          <Link to="/my-orders">
            Quay về đơn hàng của tôi
          </Link>
  
        </div>
      );
  
    }
  
    // Reset component khi chuyển sang đơn khác
    return (
      <PaymentScreen
        key={orderId}
        orderId={orderId}
      />
    );
  
  }
  