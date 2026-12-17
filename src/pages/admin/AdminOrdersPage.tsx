// Import Hook React
import { useEffect, useState } from "react";

// Import kiểu dữ liệu
import type {
  AdminOrder,
  AdminOrderDetail,
  AdminOrderQuery,
  AdminOrderStatus,
  PaymentStatus,
  OrderSort,
  PageResult,
} from "../../types/admin-management";

// Import các API
import {
  getAdminOrders,
  getAdminOrderById,
  updateAdminOrderStatus,
  syncAdminOrderPayment,
} from "../../services/adminManagementService";

// Import các component dùng chung
import AdminModal from "../../components/AdminModal";
import Pagination from "../../components/Pagination";

// Import hàm hỗ trợ
import { getErrorMessage } from "../../services/api";
import { formatPrice } from "../../utils/format";

import OrderItemImage
  from "../../components/account/OrderItemImage";

import "../../styles/order-detail.css";

import {
  ORDER_STATUS_LABELS,
  ORDER_TRANSITIONS,
  PAYMENT_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
} from "../../utils/orderStatus";

// ==========================================
// KIỂM TRA QUYỀN CHUYỂN TRẠNG THÁI ĐƠN
// ==========================================

function getAllowedStatuses(
  order: AdminOrderDetail
): AdminOrderStatus[] {

  const transitions =
    ORDER_TRANSITIONS[order.status] ?? [];

  // Không xác nhận hoặc giao đơn payOS chưa trả tiền
  // Hoặc giao dịch đang cần đối soát
  if (
    order.paymentMethod === "payos" &&
    (
      order.paymentStatus !== "paid" ||
      order.payosStatus === "review"
    )
  ) {

    // Chỉ cho phép hủy nếu trạng thái đơn hỗ trợ
    return transitions.filter(
      (status) => status === "cancelled"
    );

  }

  return [...transitions];

}

// Component trang quản lý đơn hàng
export default function AdminOrdersPage() {

  // ==========================================
  // 1. STATE DANH SÁCH VÀ BỘ LỌC
  // ==========================================

  const [data, setData] =
    useState<PageResult<AdminOrder> | null>(null);

  const [keyword, setKeyword] = useState("");

  const [query, setQuery] =
  useState<AdminOrderQuery>({
    keyword: "",
    status: "all",
    paymentStatus: "all",
    paymentMethod: "all",
    sort: "newest",
    page: 1,
    limit: 8,
  });

  const [loading, setLoading] = useState(true);
  const [version, setVersion] = useState(0);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // ==========================================
  // 2. STATE MODAL
  // ==========================================

  const [modalOpen, setModalOpen] =
    useState(false);

  const [detail, setDetail] =
    useState<AdminOrderDetail | null>(null);

  const [nextStatus, setNextStatus] =
    useState<AdminOrderStatus | "">("");

  const [detailLoading, setDetailLoading] =
    useState(false);

  const [saving, setSaving] =
    useState(false);

  const [modalError, setModalError] =
    useState("");

  // ==========================================
  // 3. DEBOUNCE TỪ KHÓA 400MS
  // ==========================================

  useEffect(() => {

    const timer = window.setTimeout(() => {

      // Không gọi API lần nữa nếu từ khóa không thay đổi
      setQuery((prev) => prev.keyword === keyword.trim()
        ? prev
        : {
            ...prev,
            keyword: keyword.trim(),
            page: 1,
          }
      );

    }, 400);

    return () => {
      window.clearTimeout(timer);
    };

  }, [keyword]);

  // ==========================================
  // 4. TẢI DANH SÁCH ĐƠN HÀNG
  // ==========================================

  useEffect(() => {

    let active = true;

    setLoading(true);
    setError("");

    getAdminOrders(query)

      .then((result) => {

        if (active) {
          setData(result);
        }

      })

      .catch((err) => {

        if (active) {
          setData(null);
        setError(getErrorMessage(err));
        }

      })

      .finally(() => {

        if (active) {
          setLoading(false);
        }

      });

    return () => {
      active = false;
    };

  }, [query, version]);

  // Hàm cập nhật điều kiện lọc
  function changeFilter<
    K extends keyof AdminOrderQuery
  >(
    key: K,
    value: AdminOrderQuery[K]
  ) {

    setQuery((prev) => ({
      ...prev,
      [key]: value,
      page: 1,
    }));
  }

  // Xóa từ khóa tìm kiếm
  const clearSearch = () => {

    setKeyword("");

    changeFilter("keyword", "");
  };

// Tải lại danh sách và giữ nguyên các bộ lọc
const handleRefresh = () => {

  setError("");
  setMessage("");

  setQuery((prev) => prev.keyword === keyword.trim()
    ? prev
    : {
        ...prev,
        keyword: keyword.trim(),
        page: 1,
      }
  );

  setVersion((prev) => prev + 1);

};

  // ==========================================
  // 5. MỞ MODAL CHI TIẾT ĐƠN HÀNG
  // ==========================================

  // ==========================================
// MỞ CHI TIẾT ĐƠN HÀNG
// ==========================================

const openDetail = async (
  id: number,
  checkPayment = false
) => {

  if (modalOpen || saving || detailLoading) return;

  setMessage("");
  setDetail(null);
  setNextStatus("");
  setModalError("");
  setModalOpen(true);
  setDetailLoading(true);

  try {

    // Lấy thông tin đơn hàng
    const result = await getAdminOrderById(id);

    setDetail(result);

    // Đối soát nếu Admin bấm nút Kiểm tra
    if (
      checkPayment &&
      result.paymentMethod === "payos"
    ) {

      await syncAdminOrderPayment(id);

      // Lấy lại trạng thái sau khi kiểm tra
      const updated = await getAdminOrderById(id);

      setDetail(updated);

      setMessage(
        `Đã kiểm tra giao dịch đơn hàng #${id}`
      );

    }

  } catch (err) {

    setModalError(getErrorMessage(err));

  } finally {

    setDetailLoading(false);

    // Đồng bộ lại bảng danh sách
    if (checkPayment) {

      setVersion((prev) => prev + 1);

    }

  }

};

  // Đóng Modal
  const closeModal = () => {

    if (saving || detailLoading) return;

    setModalOpen(false);
    setDetail(null);
  };

// ==========================================
// ĐỐI SOÁT THANH TOÁN PAYOS
// ==========================================

const handleSyncPayment = async () => {

  if (
    !detail ||
    saving ||
    detailLoading ||
    detail.paymentMethod !== "payos"
  ) {

    return;

  }

  const orderId = detail.id;

  setSaving(true);
  setModalError("");
  setNextStatus("");

  try {

    // Kiểm tra giao dịch thông qua Backend
    await syncAdminOrderPayment(orderId);

    // Lấy lại thông tin mới nhất
    const updated =
      await getAdminOrderById(orderId);

    setDetail(updated);

    setMessage(
      `Đã kiểm tra giao dịch đơn hàng #${orderId}`
    );

  } catch (err) {

    setModalError(getErrorMessage(err));

  } finally {

    // Tải lại danh sách đơn hàng
    setVersion((prev) => prev + 1);

    setSaving(false);

  }

};

  // ==========================================
  // 6. CẬP NHẬT TRẠNG THÁI ĐƠN HÀNG
  // ==========================================

  const handleUpdateStatus = async () => {

    if (!detail || !nextStatus || saving) return;

    // Kiểm tra trạng thái chuyển tiếp
    if (
      !getAllowedStatuses(detail)
        .includes(nextStatus)
    ) {

      setModalError(
        "Không thể chuyển sang trạng thái này"
      );

      return;
    }

    // Xác nhận trước khi hủy đơn
    if (
      nextStatus === "cancelled" &&
      !window.confirm(
        "Bạn có chắc muốn hủy đơn hàng? " +
        "Sản phẩm sẽ được hoàn lại tồn kho. " +
        "Nếu đã nhận tiền, đơn hàng có thể cần hoàn tiền."
      )
    ) {
      return;
    }

    setSaving(true);
    setModalError("");

    try {

      // Sử dụng API cập nhật đơn hàng cũ
      await updateAdminOrderStatus(
        detail.id,
        nextStatus
      );

      setMessage("Đã cập nhật trạng thái đơn hàng");

      // Đóng Modal
      setModalOpen(false);
      setDetail(null);

      // Tải lại danh sách
      setVersion((prev) => prev + 1);

    } catch (err) {

      setModalError(getErrorMessage(err));

    } finally {

      setSaving(false);
    }
  };

  // ==========================================
  // 7. GIAO DIỆN
  // ==========================================

  return (
    <div className="pxh-crud-page">

      {/* Tiêu đề trang */}
      <div className="pxh-crud-heading">
        <div>
          <h1>Quản lý đơn hàng</h1>
          <p>
            Tổng số đơn hàng phù hợp:{" "}
            {data?.total ?? 0}
          </p>
        </div>
      </div>

      {/* Thông báo thành công */}
      {message && (
        <p className="pxh-crud-success" role="status">
          {message}
        </p>
      )}

      {/* Thông báo lỗi */}
      {error && (
        <div className="pxh-crud-error" role="alert">
          {error}

          <button
            className="pxh-crud-secondary"
            onClick={() =>
              setVersion((prev) => prev + 1)
            }
          >
            Thử lại
          </button>
        </div>
      )}

      <div className="pxh-crud-card">

        {/* =================================
            THANH TÌM KIẾM VÀ LỌC
            ================================= */}

        <div className="pxh-crud-toolbar">

          {/* Ô tìm kiếm */}
          <div className="pxh-search-wrapper">

            <span
              className="pxh-search-icon"
              aria-hidden="true"
            >
              🔍
            </span>

            <input
              className="pxh-crud-search"
              placeholder="Tìm mã đơn, tên, SĐT..."
              aria-label="Tìm kiếm đơn hàng"
              value={keyword}
              onChange={(e) =>
                setKeyword(e.target.value)
              }
            />

            {keyword && (
              <button
                className="pxh-search-clear"
                type="button"
                aria-label="Xóa từ khóa"
                onClick={clearSearch}
              >
                ×
              </button>
            )}

          </div>
          {/* Nút tải lại danh sách */}
          <button
            type="button"
            className="pxh-admin-order-refresh"
            title="Tải lại danh sách"
            aria-label="Tải lại danh sách đơn hàng"
            disabled={loading}
            onClick={handleRefresh}
          >
            <span
              className={loading ? "is-spinning" : ""}
              aria-hidden="true"
            >
              ↻
            </span>
          </button>
          {/* Lọc trạng thái đơn */}
          <select
            className="pxh-crud-sort"
            aria-label="Lọc trạng thái đơn hàng"
            value={query.status}
            onChange={(e) =>
              changeFilter(
                "status",
                e.target.value as AdminOrderStatus | "all"
              )
            }
          >

            <option value="all">
              Tất cả trạng thái
            </option>

            {Object.entries(
              ORDER_STATUS_LABELS
            ).map(([value, label]) => (

              <option key={value} value={value}>
                {label}
              </option>

            ))}

          </select>

          {/* Lọc trạng thái thanh toán */}
          <select
            className="pxh-crud-sort"
            aria-label="Lọc thanh toán"
            value={query.paymentStatus}
            onChange={(e) =>
              changeFilter(
                "paymentStatus",
                e.target.value as PaymentStatus | "all"
              )
            }
          >

            <option value="all">
              Tất cả thanh toán
            </option>

            {Object.entries(
              PAYMENT_STATUS_LABELS
            ).map(([value, label]) => (

              <option key={value} value={value}>
                {label}
              </option>

            ))}

          </select>

            {/* Lọc phương thức thanh toán */}
            <select
              className="pxh-crud-sort"
              aria-label="Lọc phương thức thanh toán"
              value={query.paymentMethod ?? "all"}
              onChange={(e) =>
                changeFilter(
                  "paymentMethod",
                  e.target.value as
                    AdminOrderQuery["paymentMethod"]
                )
              }
            >
              <option value="all">
                Tất cả phương thức
              </option>

              <option value="cod">
                Thanh toán COD
              </option>

              <option value="payos">
                Chuyển khoản payOS
              </option>

              <option value="sepay">
                SePay (đơn cũ)
              </option>
            </select>

          {/* Sắp xếp */}
          <select
            className="pxh-crud-sort"
            aria-label="Sắp xếp đơn hàng"
            value={query.sort}
            onChange={(e) =>
              changeFilter(
                "sort",
                e.target.value as OrderSort
              )
            }
          >

            <option value="newest">Mới nhất</option>
            <option value="oldest">Cũ nhất</option>
            <option value="name_asc">Tên A - Z</option>
            <option value="name_desc">Tên Z - A</option>

            <option value="total_asc">
              Tổng tiền tăng dần
            </option>

            <option value="total_desc">
              Tổng tiền giảm dần
            </option>

          </select>

        </div>

        {/* =================================
            BẢNG ĐƠN HÀNG
            ================================= */}

        {loading ? (

          <p className="pxh-crud-empty">
            Đang tải đơn hàng...
          </p>

        ) : !data?.items.length ? (

          <p className="pxh-crud-empty">
            Không tìm thấy đơn hàng.
          </p>

        ) : (

          <>

            <div className="pxh-crud-table-wrapper">

              <table className="pxh-crud-table">

              <thead>
              <tr>
                <th>Mã đơn</th>
                <th>Khách hàng</th>
                <th>Ngày đặt</th>
                <th>Tổng tiền</th>
                <th>Phương thức</th>
                <th>Thanh toán</th>
                <th>Tiền nhận qua payOS</th>
                <th>Trạng thái đơn</th>
                <th>Thao tác</th>
              </tr>
            </thead>

                <tbody>

                  {data.items.map((order) => (

                    <tr key={order.id}>

                      <td>#{order.id}</td>

                      <td>

                        <strong>
                          {order.customerName}
                        </strong>

                        <small className="pxh-table-subtext">
                          {order.phone}
                        </small>

                      </td>

                      <td>
                        {new Date(order.createdAt)
                          .toLocaleDateString("vi-VN")}
                      </td>

                      <td>
                        {formatPrice(order.total)}
                      </td>

                      <td>
                      <span className="pxh-admin-payment-method">
                        {PAYMENT_METHOD_LABELS[order.paymentMethod]}
                      </span>
                    </td>

                      <td>

                        <span
                          className={
                            `pxh-payment-status ${order.paymentStatus}`
                          }
                        >
                          {PAYMENT_STATUS_LABELS[
                            order.paymentStatus
                          ]}
                        </span>

                        {/* Cảnh báo giao dịch bất thường */}
                        {order.payosStatus === "review" && (
                          <small className="pxh-admin-payment-warning">
                            Cần đối soát
                          </small>
                        )}

                      </td>

                      {/* Số tiền thực nhận qua payOS */}
                      <td>
                        {order.paymentMethod === "payos" &&
                         order.paymentAmountReceived != null ? (
                          <strong className="pxh-admin-received">
                            {formatPrice(order.paymentAmountReceived)}
                          </strong>
                        ) : (
                          <span className="pxh-table-subtext">—</span>
                        )}
                      </td>

                      <td>

                        <span
                          className={
                            `pxh-order-status ${order.status}`
                          }
                        >
                          {ORDER_STATUS_LABELS[order.status]}
                        </span>

                      </td>

                      <td>
                        <div className="pxh-admin-order-actions">
                          <button
                            type="button"
                            className="pxh-action-view"
                            onClick={() => openDetail(order.id)}
                          >
                            Xem chi tiết
                          </button>

                          {/* Đối soát trực tiếp giao dịch payOS */}
                          {order.paymentMethod === "payos" && (
                            <button
                              type="button"
                              className="pxh-admin-sync-button"
                              disabled={detailLoading || saving}
                              onClick={() => openDetail(order.id, true)}
                            >
                              ↻ Kiểm tra
                            </button>
                          )}
                        </div>
                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

            {/* Phân trang */}
            <Pagination
              page={data.page}
              totalPages={data.totalPages}
              onChange={(page) =>
                setQuery((prev) => ({
                  ...prev,
                  page,
                }))
              }
            />

          </>

        )}

      </div>

      {/* =====================================
          MODAL CHI TIẾT ĐƠN HÀNG
          ===================================== */}

      {modalOpen && (

        <AdminModal
          wide
          title={
            detail
              ? `Chi tiết đơn hàng #${detail.id}`
              : "Chi tiết đơn hàng"
          }
          onClose={closeModal}
          busy={saving || detailLoading}
        >

          {detailLoading ? (

            <p className="pxh-crud-empty">
              Đang tải đơn hàng...
            </p>

          ) : detail && (

            <div className="pxh-order-detail">

              {/* Thông tin khách hàng */}
              <div className="pxh-order-info-grid">

                <section className="pxh-order-info-card">

                  <h3>Thông tin người nhận</h3>

                  <p>Họ tên: {detail.customerName}</p>

                  <p>Điện thoại: {detail.phone}</p>

                  <p>Email: {detail.email || "Không có"}</p>

                  <p>Địa chỉ: {detail.address}</p>

                </section>

                <section className="pxh-order-info-card">

                  <h3>Thông tin đơn hàng</h3>

                  <p>Mã đơn: #{detail.id}</p>

                  <p>
                    Ngày đặt:{" "}
                    {new Date(detail.createdAt)
                      .toLocaleString("vi-VN")}
                  </p>

                  <p>
                    Phương thức:{" "}
                    {PAYMENT_METHOD_LABELS[
                      detail.paymentMethod
                    ]}
                  </p>

                  <p>
                    Thanh toán:{" "}
                    {PAYMENT_STATUS_LABELS[
                      detail.paymentStatus
                    ]}
                  </p>

                  <p>
                    Trạng thái:{" "}
                    {ORDER_STATUS_LABELS[detail.status]}
                  </p>

                  {/* Số tiền thực nhận và cảnh báo đối soát */}
                  {detail.paymentMethod === "payos" && (
                    <>
                      <p>
                        Số tiền đã nhận:{" "}
                        <strong className="pxh-admin-received">
                          {detail.paymentAmountReceived != null
                            ? formatPrice(detail.paymentAmountReceived)
                            : "Chưa có dữ liệu"}
                        </strong>
                      </p>

                      {detail.payosStatus === "review" && (
                        <div className="pxh-admin-payment-alert">
                          Giao dịch cần được đối soát trước khi
                          tiếp tục xử lý đơn hàng.
                        </div>
                      )}
                    </>
                  )}

                </section>

              </div>

              {/* Danh sách sản phẩm đã mua */}
              <h3>Chi tiết sản phẩm</h3>

              <div className="pxh-crud-table-wrapper">

                <table className="pxh-crud-table">

                  <thead>
                    <tr>
                      <th>Sản phẩm</th>
                      <th>Đơn giá</th>
                      <th>Số lượng</th>
                      <th>Thành tiền</th>
                    </tr>
                  </thead>

                  <tbody>

                    {detail.items.map((item) => (

                      <tr key={item.productId}>

                        <td>
                          <div className="pxh-order-product-cell">
                            {/* Ảnh đại diện và tên sản phẩm */}
                            <OrderItemImage
                              image={item.image}
                              name={item.name}
                            />
                            <strong>{item.name}</strong>
                          </div>
                        </td>

                        <td>
                          {formatPrice(item.unitPrice)}
                        </td>

                        <td>{item.quantity}</td>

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

              {/* Tổng tiền */}
              <div className="pxh-order-grand-total">
                <strong>Tổng thanh toán</strong>
                <strong>{formatPrice(detail.total)}</strong>
              </div>

              {/* Cảnh báo đơn payOS chưa thanh toán */}
              {detail.paymentMethod === "payos" &&
               detail.paymentStatus === "unpaid" &&
               detail.status !== "cancelled" && (
                <div className="pxh-admin-payment-alert">
                  Đơn hàng chưa hoàn tất thanh toán.
                  Vui lòng kiểm tra giao dịch trước khi
                  xác nhận hoặc giao hàng.
                </div>
              )}

              {/* Chỉ hiển thị trạng thái được phép chuyển */}
              {getAllowedStatuses(detail).length > 0 ? (

                <div className="pxh-order-update">

                  <label htmlFor="order-next-status">
                    Cập nhật trạng thái
                  </label>

                  <select
                    id="order-next-status"
                    className="pxh-crud-sort"
                    value={nextStatus}
                    disabled={saving}
                    onChange={(e) =>
                      setNextStatus(
                        e.target.value as AdminOrderStatus | ""
                      )
                    }
                  >

                    <option value="">
                      Chọn trạng thái mới
                    </option>

                    {getAllowedStatuses(detail).map((status) => (

                      <option key={status} value={status}>
                        {ORDER_STATUS_LABELS[status]}
                      </option>

                    ))}

                  </select>

                </div>

              ) : (

                <p className="pxh-crud-result">
                  Hiện không có trạng thái mới được phép cập nhật.
                </p>

              )}

            </div>

          )}

          {modalError && (
            <p className="pxh-crud-error" role="alert">
              {modalError}
            </p>
          )}

          {/* Các nút trong Modal */}
          <div className="pxh-modal-footer">

            {/* Kiểm tra giao dịch payOS */}
            {detail?.paymentMethod === "payos" && (
              <button
                type="button"
                className="pxh-admin-sync-button"
                disabled={saving || detailLoading}
                onClick={handleSyncPayment}
              >
                ↻ Kiểm tra thanh toán
              </button>
            )}

            <button
              type="button"
              className="pxh-crud-secondary"
              disabled={saving || detailLoading}
              onClick={closeModal}
            >
              Đóng
            </button>

            {detail &&
             getAllowedStatuses(detail).length > 0 && (

              <button
                className="pxh-crud-primary"
                type="button"
                disabled={
                  !nextStatus || saving || detailLoading
                }
                onClick={handleUpdateStatus}
              >
                {saving ? "Đang cập nhật..." : "Cập nhật"}
              </button>

            )}

          </div>

        </AdminModal>

      )}

    </div>
  );
}