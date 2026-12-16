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
} from "../../services/adminManagementService";

// Import các component dùng chung
import AdminModal from "../../components/AdminModal";
import Pagination from "../../components/Pagination";

// Import hàm hỗ trợ
import { getErrorMessage } from "../../services/api";
import { formatPrice } from "../../utils/format";

import {
  ORDER_STATUS_LABELS,
  ORDER_TRANSITIONS,
  PAYMENT_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
} from "../../utils/orderStatus";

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

      setQuery((prev) => ({
        ...prev,
        keyword: keyword.trim(),
        page: 1,
      }));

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

  // ==========================================
  // 5. MỞ MODAL CHI TIẾT ĐƠN HÀNG
  // ==========================================

  const openDetail = async (id: number) => {

    setDetail(null);
    setNextStatus("");
    setModalError("");
    setModalOpen(true);
    setDetailLoading(true);

    try {

      const result =
        await getAdminOrderById(id);

      setDetail(result);

    } catch (err) {

      setModalError(getErrorMessage(err));

    } finally {

      setDetailLoading(false);
    }
  };

  // Đóng Modal
  const closeModal = () => {

    if (saving || detailLoading) return;

    setModalOpen(false);
    setDetail(null);
  };

  // ==========================================
  // 6. CẬP NHẬT TRẠNG THÁI ĐƠN HÀNG
  // ==========================================

  const handleUpdateStatus = async () => {

    if (!detail || !nextStatus || saving) return;

    // Kiểm tra trạng thái chuyển tiếp
    if (
      !ORDER_TRANSITIONS[detail.status]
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
        "Sản phẩm sẽ được hoàn lại tồn kho."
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
                    <th>Thanh toán</th>
                    <th>Trạng thái</th>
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

                        <span
                          className={
                            `pxh-payment-status ${order.paymentStatus}`
                          }
                        >
                          {PAYMENT_STATUS_LABELS[
                            order.paymentStatus
                          ]}
                        </span>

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
                        <button
                          className="pxh-action-view"
                          onClick={() =>
                            openDetail(order.id)
                          }
                        >
                          Xem chi tiết
                        </button>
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

                        <td>{item.name}</td>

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

              {/* Cập nhật trạng thái */}
              {ORDER_TRANSITIONS[detail.status].length > 0 ? (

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

                    {ORDER_TRANSITIONS[
                      detail.status
                    ].map((status) => (

                      <option key={status} value={status}>
                        {ORDER_STATUS_LABELS[status]}
                      </option>

                    ))}

                  </select>

                </div>

              ) : (

                <p className="pxh-crud-result">
                  Đơn hàng đã kết thúc, không thể cập nhật thêm.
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

            <button
              className="pxh-crud-secondary"
              disabled={saving || detailLoading}
              onClick={closeModal}
            >
              Đóng
            </button>

            {detail && (
              ORDER_TRANSITIONS[detail.status].length > 0
            ) && (

              <button
                className="pxh-crud-primary"
                disabled={!nextStatus || saving}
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