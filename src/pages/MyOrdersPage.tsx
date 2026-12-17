
// Import Hook React
import { useEffect, useState } from "react";

// Import công cụ điều hướng
import { Link } from "react-router";

// Import API đơn hàng
import { getMyOrders } from "../services/orderService";

// Import kiểu dữ liệu đơn hàng
import type {
  OrderSummary,
} from "../services/orderService";

// Import hàm xử lý lỗi
import { getErrorMessage } from "../services/api";

// Import hàm định dạng tiền
import { formatPrice } from "../utils/format";

// Import trạng thái đơn hàng
import {
  ORDER_STATUS_LABELS,
} from "../utils/orderStatus";

// Import tiện ích thanh toán
import {
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
  canResumePayment,
  isPaymentExpired,
  needsPaymentReview,
} from "../utils/paymentStatus";

// Tái sử dụng thanh tìm kiếm có nút X và Refresh
import SearchInput from "../components/SearchInput";

// Import Popup chi tiết đơn hàng
import OrderDetailModal
  from "../components/account/OrderDetailModal";

// Import CSS
import "../styles/account.css";

// Mỗi trang hiển thị 8 đơn hàng
const PAGE_SIZE = 8;

// ==========================================
// COMPONENT ĐƠN HÀNG CỦA TÔI
// ==========================================

export default function MyOrdersPage() {

  // Lưu danh sách đơn hàng
  const [orders, setOrders] =
    useState<OrderSummary[]>([]);

  // Lưu trạng thái đang tải
  const [loading, setLoading] =
    useState(true);

  // Lưu thông báo lỗi
  const [error, setError] = useState("");

  // Quản lý tìm kiếm
  const [keyword, setKeyword] = useState("");

  // Lọc trạng thái đơn hàng
  const [status, setStatus] = useState("all");

  // Lọc trạng thái thanh toán
  const [paymentStatus, setPaymentStatus] =
    useState("all");

  // Lọc phương thức thanh toán
  const [paymentMethod, setPaymentMethod] =
    useState("all");

  // Sắp xếp đơn hàng
  const [sort, setSort] = useState("newest");

  // Trang hiện tại
  const [page, setPage] = useState(1);

  // Quản lý thao tác Refresh
  const [refreshVersion, setRefreshVersion] =
    useState(0);

  // Quản lý Modal chi tiết
  const [selectedId, setSelectedId] =
    useState<number | null>(null);

  // Lưu thời gian hiện tại
  const [now, setNow] = useState(
    () => Math.floor(Date.now() / 1000)
  );

  // ==========================================
  // 1. LẤY DANH SÁCH ĐƠN HÀNG
  // ==========================================

  useEffect(() => {

    // Kiểm soát kết quả bất đồng bộ
    let active = true;

    // Gọi API lấy đơn hàng
    getMyOrders()

      // Lưu dữ liệu trả về
      .then((data) => {

        if (active) {

          setOrders(data);
          setError("");

        }

      })

      // Xử lý lỗi
      .catch((err) => {

        if (active) {

          setError(getErrorMessage(err));

        }

      })

      // Kết thúc quá trình tải
      .finally(() => {

        if (active) {

          setLoading(false);

        }

      });

    // Cleanup khi chuyển trang
    return () => {

      active = false;

    };

  }, [refreshVersion]);

  // ==========================================
  // 2. CẬP NHẬT THỜI GIAN THANH TOÁN
  // ==========================================

  useEffect(() => {

    // Cập nhật thời gian để ẩn nút thanh toán
    // khi giao dịch đã hết hạn
    const timer = window.setInterval(() => {

      setNow(
        Math.floor(Date.now() / 1000)
      );

    }, 1000);

    // Dừng đồng hồ khi chuyển trang
    return () => {

      window.clearInterval(timer);

    };

  }, []);

  // ==========================================
  // 3. REFRESH DANH SÁCH ĐƠN HÀNG
  // ==========================================

  const handleRefresh = () => {

    if (loading) return;

    // Đặt lại các bộ lọc
    setKeyword("");
    setStatus("all");
    setPaymentStatus("all");
    setPaymentMethod("all");

    // Sắp xếp mặc định
    setSort("newest");

    // Quay về trang đầu
    setPage(1);

    // Xóa lỗi cũ
    setError("");

    // Bật trạng thái tải
    setLoading(true);

    // Gọi lại API
    setRefreshVersion(
      (previous) => previous + 1
    );

  };

  // ==========================================
  // 4. TÌM KIẾM VÀ LỌC ĐƠN HÀNG
  // ==========================================

  // Chuẩn hóa từ khóa
  const search = keyword
    .trim()
    .replace(/^#/, "")
    .trim();

  // Lọc danh sách đơn hàng
  const filtered = orders.filter((order) => {

    // Tìm theo mã đơn hàng
    const matchesKeyword =
      String(order.id).includes(search);

    // Lọc trạng thái xử lý
    const matchesStatus =
      status === "all" ||
      order.status === status;

    // Lọc trạng thái thanh toán
    const matchesPaymentStatus =
      paymentStatus === "all" ||
      order.paymentStatus === paymentStatus;

    // Lọc phương thức thanh toán
    const matchesPaymentMethod =
      paymentMethod === "all" ||
      order.paymentMethod === paymentMethod;

    return (

      matchesKeyword &&
      matchesStatus &&
      matchesPaymentStatus &&
      matchesPaymentMethod

    );

  });

  // ==========================================
  // 5. SẮP XẾP ĐƠN HÀNG
  // ==========================================

  filtered.sort((a, b) => {

    switch (sort) {

      case "oldest":
        return a.id - b.id;

      case "total_asc":
        return a.total - b.total;

      case "total_desc":
        return b.total - a.total;

      default:
        return b.id - a.id;

    }

  });

  // ==========================================
  // 6. PHÂN TRANG
  // ==========================================

  // Tổng số trang
  const totalPages = Math.max(
    1,
    Math.ceil(filtered.length / PAGE_SIZE)
  );

  // Đảm bảo trang hiện tại hợp lệ
  const currentPage = Math.min(
    page,
    totalPages
  );

  // Danh sách đơn hàng trên trang hiện tại
  const items = filtered.slice(

    (currentPage - 1) * PAGE_SIZE,

    currentPage * PAGE_SIZE

  );

  // ==========================================
  // 7. HIỂN THỊ GIAO DIỆN
  // ==========================================

  return (
    <section className="pxh-account-content pxh-orders-page">

      {/* Tiêu đề */}
      <div className="pxh-orders-heading">

        <div>

          <h3>Đơn hàng của tôi</h3>

          <p>
            Theo dõi đơn hàng và quản lý thanh toán.
          </p>

        </div>

      </div>

      {/* =====================================
          8. THANH TÌM KIẾM
      ====================================== */}

      <div className="pxh-orders-search">

        <SearchInput

          value={keyword}

          placeholder="Tìm mã đơn hàng..."

          loading={loading}

          onChange={(value) => {

            setKeyword(value);
            setPage(1);

          }}

          onRefresh={handleRefresh}

        />

      </div>

      {/* =====================================
          9. BỘ LỌC ĐƠN HÀNG
      ====================================== */}

      <div className="pxh-orders-filters">

        {/* Lọc trạng thái đơn hàng */}
        <label>

          <span>Trạng thái đơn hàng</span>

          <select
            value={status}
            onChange={(e) => {

              setStatus(e.target.value);
              setPage(1);

            }}
          >

            <option value="all">
              Tất cả trạng thái
            </option>

            {Object.entries(ORDER_STATUS_LABELS)
              .map(([value, label]) => (

                <option
                  key={value}
                  value={value}
                >
                  {label}
                </option>

              ))}

          </select>

        </label>

        {/* Lọc trạng thái thanh toán */}
        <label>

          <span>Trạng thái thanh toán</span>

          <select
            value={paymentStatus}
            onChange={(e) => {

              setPaymentStatus(e.target.value);
              setPage(1);

            }}
          >

            <option value="all">
              Tất cả thanh toán
            </option>

            {Object.entries(PAYMENT_STATUS_LABELS)
              .map(([value, label]) => (

                <option
                  key={value}
                  value={value}
                >
                  {label}
                </option>

              ))}

          </select>

        </label>

        {/* Lọc phương thức thanh toán */}
        <label>

          <span>Phương thức</span>

          <select
            value={paymentMethod}
            onChange={(e) => {

              setPaymentMethod(e.target.value);
              setPage(1);

            }}
          >

            <option value="all">
              Tất cả phương thức
            </option>

            {Object.entries(PAYMENT_METHOD_LABELS)
              .map(([value, label]) => (

                <option
                  key={value}
                  value={value}
                >
                  {label}
                </option>

              ))}

          </select>

        </label>

        {/* Sắp xếp */}
        <label>

          <span>Sắp xếp</span>

          <select
            value={sort}
            onChange={(e) => {

              setSort(e.target.value);
              setPage(1);

            }}
          >

            <option value="newest">
              Mới nhất
            </option>

            <option value="oldest">
              Cũ nhất
            </option>

            <option value="total_asc">
              Giá tăng dần
            </option>

            <option value="total_desc">
              Giá giảm dần
            </option>

          </select>

        </label>

      </div>

      {/* =====================================
          10. CÁC TRẠNG THÁI TẢI DỮ LIỆU
      ====================================== */}

      {/* Đang tải đơn hàng */}
      {loading && (

        <div className="pxh-orders-empty">

          <span className="pxh-orders-spinner" />

          <p>Đang tải danh sách đơn hàng...</p>

        </div>

      )}

      {/* Lỗi tải đơn hàng */}
      {!loading && error && (

        <div className="pxh-account-error">

          <p>{error}</p>

          <button
            type="button"
            className="pxh-view-order"
            onClick={handleRefresh}
          >
            Thử lại
          </button>

        </div>

      )}

      {/* Danh sách trống */}
      {!loading &&
        !error &&
        filtered.length === 0 && (

          <div className="pxh-orders-empty">

            <div className="pxh-orders-empty-icon">
              📦
            </div>

            <h3>
              {orders.length === 0
                ? "Bạn chưa có đơn hàng"
                : "Không tìm thấy đơn hàng"}
            </h3>

            <p>
              {orders.length === 0
                ? "Hãy chọn những sản phẩm bạn yêu thích."
                : "Hãy thử thay đổi từ khóa hoặc bộ lọc."}
            </p>

            {orders.length === 0 ? (

              <Link
                to="/"
                className="pxh-order-pay-button"
              >
                Tiếp tục mua sắm
              </Link>

            ) : (

              <button
                type="button"
                className="pxh-view-order"
                onClick={handleRefresh}
              >
                Đặt lại bộ lọc
              </button>

            )}

          </div>

      )}

      {/* =====================================
          11. DANH SÁCH ĐƠN HÀNG
      ====================================== */}

      {!loading &&
        !error &&
        filtered.length > 0 && (

          <>

            {/* Tổng số đơn hàng tìm thấy */}
            <div className="pxh-orders-result">

              Tìm thấy{" "}

              <strong>{filtered.length}</strong>

              {" "}đơn hàng.

            </div>

            <div className="pxh-table-wrapper">

              <table className="pxh-order-table pxh-orders-enhanced-table">

                {/* Tiêu đề bảng */}
                <thead>

                  <tr>

                    <th>Mã đơn</th>

                    <th>Ngày đặt</th>

                    <th>Tổng tiền</th>

                    <th>Trạng thái đơn</th>

                    <th>Thanh toán</th>

                    <th>Thao tác</th>

                  </tr>

                </thead>

                {/* Nội dung bảng */}
                <tbody>

                  {items.map((order) => {

                    // Kiểm tra còn được thanh toán
                    const canPay =
                      canResumePayment(order, now);

                    // Kiểm tra thời hạn
                    const expired =
                      isPaymentExpired(order, now);

                    // Kiểm tra đối soát
                    const needsReview =
                      needsPaymentReview(order);

                    return (

                      <tr key={order.id}>

                        {/* Mã đơn hàng */}
                        <td>

                          <strong className="pxh-orders-id">
                            #{order.id}
                          </strong>

                        </td>

                        {/* Ngày đặt hàng */}
                        <td>

                          {new Date(order.createdAt)
                            .toLocaleDateString("vi-VN")}

                        </td>

                        {/* Tổng tiền */}
                        <td>

                          <strong className="pxh-orders-total">

                            {formatPrice(order.total)}

                          </strong>

                        </td>

                        {/* Trạng thái đơn hàng */}
                        <td>

                          <span
                            className={
                              `pxh-order-badge pxh-status-${order.status}`
                            }
                          >

                            {ORDER_STATUS_LABELS[
                              order.status as keyof typeof ORDER_STATUS_LABELS
                            ] ?? order.status}

                          </span>

                        </td>

                        {/* =====================================
                            THÔNG TIN THANH TOÁN
                        ====================================== */}

                        <td>

                          <div className="pxh-orders-payment">

                            {/* Phương thức thanh toán */}
                            <span className="pxh-orders-method">

                              {order.paymentMethod === "cod"
                                ? "COD"
                                : order.paymentMethod === "payos"
                                  ? "payOS"
                                  : "SePay"}

                            </span>

                            {/* Trạng thái thanh toán */}
                            <span
                              className={
                                `pxh-order-badge pxh-pay-status-${order.paymentStatus}`
                              }
                            >

                              {PAYMENT_STATUS_LABELS[
                                order.paymentStatus
                              ] ?? order.paymentStatus}

                            </span>

                            {/* Cảnh báo đối soát */}
                            {needsReview && (

                              <small className="pxh-orders-expired">
                                Cần đối soát
                              </small>

                            )}

                            {/* Cảnh báo hết thời gian */}
                            {!needsReview &&
                              expired &&
                              order.status === "pending" && (

                                <small className="pxh-orders-expired">
                                  Hết thời gian
                                </small>

                            )}

                          </div>

                        </td>

                        {/* =====================================
                            CỘT THAO TÁC
                        ====================================== */}

                        <td>

                          <div className="pxh-orders-actions">

                            {/* Xem Popup chi tiết */}
                            <button
                              type="button"
                              className="pxh-view-order"
                              onClick={() =>
                                setSelectedId(order.id)
                              }
                            >
                              Xem chi tiết
                            </button>

                            {/* Thanh toán ngay */}
                            {canPay && (

                              <Link
                                className="pxh-order-pay-button"
                                to={`/payment/${order.id}`}
                              >
                                Thanh toán ngay
                              </Link>

                            )}

                            {/* Kiểm tra lại nếu quá hạn hoặc
                                giao dịch cần đối soát */}
                            {!canPay &&
                              order.paymentMethod === "payos" &&
                              order.status === "pending" &&
                              order.paymentStatus === "unpaid" &&
                              (expired || needsReview) && (

                                <Link
                                  className="pxh-view-order"
                                  to={`/payment/${order.id}`}
                                >
                                  Kiểm tra thanh toán
                                </Link>

                            )}

                          </div>

                        </td>

                      </tr>

                    );

                  })}

                </tbody>

              </table>

            </div>

            {/* =====================================
                12. PHÂN TRANG
            ====================================== */}

            {totalPages > 1 && (

              <div className="pxh-order-pagination">

                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() =>
                    setPage(currentPage - 1)
                  }
                >
                  ← Trước
                </button>

                <span>

                  Trang {currentPage}/{totalPages}

                </span>

                <button
                  type="button"
                  disabled={
                    currentPage >= totalPages
                  }
                  onClick={() =>
                    setPage(currentPage + 1)
                  }
                >
                  Sau →
                </button>

              </div>

            )}

          </>

      )}

      {/* =====================================
          13. MODAL XEM CHI TIẾT ĐƠN HÀNG
      ====================================== */}

      {selectedId !== null && (

        <OrderDetailModal

          key={selectedId}

          orderId={selectedId}

          onClose={() => setSelectedId(null)}

        />

      )}

    </section>
  );

}
