// Import Hook React
import { useEffect, useState } from "react";

// Import kiểu dữ liệu
import type {
  AdminCustomer,
  AdminCustomerDetail,
  AdminCustomerQuery,
  CustomerSort,
  PageResult,
} from "../../types/admin-management";

// Import API khách hàng
import {
  getAdminCustomers,
  getAdminCustomerById,
} from "../../services/adminManagementService";

// Import component dùng chung
import AdminModal from "../../components/AdminModal";
import Pagination from "../../components/Pagination";

// Import hàm hỗ trợ
import { getErrorMessage } from "../../services/api";
import { formatPrice } from "../../utils/format";

import {
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
} from "../../utils/orderStatus";

// Component quản lý khách hàng
export default function AdminCustomersPage() {

  // ==========================================
  // 1. KHAI BÁO STATE
  // ==========================================

  const [data, setData] =
    useState<PageResult<AdminCustomer> | null>(null);

  // Từ khóa tìm kiếm
  const [keyword, setKeyword] = useState("");

  // Bộ lọc và phân trang
  const [query, setQuery] =
    useState<AdminCustomerQuery>({
      keyword: "",
      sort: "newest",
      page: 1,
      limit: 8,
    });

  // Trạng thái tải dữ liệu
  const [loading, setLoading] = useState(true);

  const [version, setVersion] = useState(0);

  // Thông báo lỗi
  const [error, setError] = useState("");

  // State Modal
  const [modalOpen, setModalOpen] =
    useState(false);

  const [detail, setDetail] =
    useState<AdminCustomerDetail | null>(null);

  const [detailLoading, setDetailLoading] =
    useState(false);

  const [modalError, setModalError] =
    useState("");

  // ==========================================
  // 2. DEBOUNCE TÌM KIẾM 400MS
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
  // 3. TẢI DANH SÁCH KHÁCH HÀNG
  // ==========================================

  useEffect(() => {

    let active = true;

    setLoading(true);
    setError("");

    getAdminCustomers(query)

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

  // ==========================================
  // 4. XÓA TỪ KHÓA TÌM KIẾM
  // ==========================================

  const clearSearch = () => {

    setKeyword("");

    setQuery((prev) => ({
      ...prev,
      keyword: "",
      page: 1,
    }));
  };

  // ==========================================
  // 5. XEM CHI TIẾT KHÁCH HÀNG
  // ==========================================

  const openDetail = async (
    id: number
  ) => {

    setModalOpen(true);
    setDetail(null);
    setModalError("");
    setDetailLoading(true);

    try {

      const result =
        await getAdminCustomerById(id);

      setDetail(result);

    } catch (err) {

      setModalError(
        getErrorMessage(err)
      );

    } finally {

      setDetailLoading(false);
    }
  };

  // Đóng Modal
  const closeModal = () => {

    if (detailLoading) return;

    setModalOpen(false);
    setDetail(null);
    setModalError("");
  };

  // ==========================================
  // 6. HIỂN THỊ GIAO DIỆN
  // ==========================================

  return (
    <div className="pxh-crud-page">

      {/* Tiêu đề */}
      <div className="pxh-crud-heading">

        <div>
          <h1>Quản lý khách hàng</h1>

          <p>
            Tổng số khách hàng phù hợp:{" "}
            {data?.total ?? 0}
          </p>
        </div>

      </div>

      {/* Thông báo lỗi */}
      {error && (

        <div
          className="pxh-crud-error"
          role="alert"
        >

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

      {/* Khung danh sách */}
      <div className="pxh-crud-card">

        {/* Thanh tìm kiếm và sắp xếp */}
        <div className="pxh-crud-toolbar">

          {/* Khung tìm kiếm */}
          <div className="pxh-search-wrapper">

            <span
              className="pxh-search-icon"
              aria-hidden="true"
            >
              🔍
            </span>

            <input
              className="pxh-crud-search"
              placeholder="Tìm tên, email, số điện thoại..."
              aria-label="Tìm kiếm khách hàng"
              value={keyword}
              onChange={(e) =>
                setKeyword(e.target.value)
              }
            />

            {/* Nút xóa từ khóa */}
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

          {/* Sắp xếp khách hàng */}
          <select
            className="pxh-crud-sort"
            aria-label="Sắp xếp khách hàng"
            value={query.sort}
            onChange={(e) => {

              setQuery((prev) => ({
                ...prev,
                sort: e.target.value as CustomerSort,
                page: 1,
              }));

            }}
          >

            <option value="newest">
              Mới nhất
            </option>

            <option value="oldest">
              Cũ nhất
            </option>

            <option value="name_asc">
              Tên A - Z
            </option>

            <option value="name_desc">
              Tên Z - A
            </option>

            <option value="orders_desc">
              Nhiều đơn hàng nhất
            </option>

            <option value="orders_asc">
              Ít đơn hàng nhất
            </option>

            <option value="total_desc">
              Giá trị đơn hoàn thành cao nhất
            </option>

          </select>

        </div>

        {/* =================================
            BẢNG DANH SÁCH KHÁCH HÀNG
            ================================= */}

        {loading ? (

          <p className="pxh-crud-empty">
            Đang tải khách hàng...
          </p>

        ) : !data?.items.length ? (

          <p className="pxh-crud-empty">
            Không tìm thấy khách hàng.
          </p>

        ) : (

          <>

            <div className="pxh-crud-table-wrapper">

              <table className="pxh-crud-table">

                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Khách hàng</th>
                    <th>Điện thoại</th>
                    <th>Ngày đăng ký</th>
                    <th>Số đơn hàng</th>
                    <th>Giá trị đơn hoàn thành</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>

                <tbody>

                  {data.items.map((customer) => (

                    <tr key={customer.id}>

                      <td>#{customer.id}</td>

                      <td>

                        <div className="pxh-customer-cell">

                          {/* Avatar khách hàng */}
                          {customer.avatar ? (

                            <img
                              className="pxh-customer-avatar"
                              src={customer.avatar}
                              alt={customer.fullName}
                            />

                          ) : (

                            <div className="pxh-customer-avatar">

                              {customer.fullName
                                .charAt(0)
                                .toUpperCase()}

                            </div>

                          )}

                          {/* Tên và email */}
                          <div>
                            <strong>
                              {customer.fullName}
                            </strong>

                            <small>
                              {customer.email}
                            </small>
                          </div>

                        </div>

                      </td>

                      <td>
                        {customer.phone || "Chưa cập nhật"}
                      </td>

                      <td>
                        {new Date(customer.createdAt)
                          .toLocaleDateString("vi-VN")}
                      </td>

                      <td>
                        {customer.totalOrders} đơn
                      </td>

                      <td>
                        {formatPrice(
                          customer.completedOrderValue
                        )}
                      </td>

                      <td>

                        <button
                          className="pxh-action-view"
                          onClick={() =>
                            openDetail(customer.id)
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
          MODAL CHI TIẾT KHÁCH HÀNG
          ===================================== */}

      {modalOpen && (

        <AdminModal
          wide
          title="Chi tiết khách hàng"
          busy={detailLoading}
          onClose={closeModal}
        >

          {detailLoading ? (

            <p className="pxh-crud-empty">
              Đang tải thông tin khách hàng...
            </p>

          ) : detail && (

            <div className="pxh-order-detail">

              {/* Hồ sơ khách hàng */}
              <div className="pxh-customer-profile">

                {detail.avatar ? (

                  <img
                    className="pxh-customer-avatar-large"
                    src={detail.avatar}
                    alt={detail.fullName}
                  />

                ) : (

                  <div className="pxh-customer-avatar-large">

                    {detail.fullName
                      .charAt(0)
                      .toUpperCase()}

                  </div>

                )}

                <div>

                  <h2>{detail.fullName}</h2>

                  <p>{detail.email}</p>

                  <small>
                    Thành viên Shop PXH
                  </small>

                </div>

              </div>

              {/* Thông tin và thống kê */}
              <div className="pxh-order-info-grid">

                <section className="pxh-order-info-card">

                  <h3>Thông tin cá nhân</h3>

                  <p>Mã khách hàng: #{detail.id}</p>

                  <p>Họ tên: {detail.fullName}</p>

                  <p>Email: {detail.email}</p>

                  <p>
                    Số điện thoại:{" "}
                    {detail.phone || "Chưa cập nhật"}
                  </p>

                  <p>
                    Địa chỉ:{" "}
                    {detail.address || "Chưa cập nhật"}
                  </p>

                  <p>
                    Ngày đăng ký:{" "}
                    {new Date(detail.createdAt)
                      .toLocaleDateString("vi-VN")}
                  </p>

                </section>

                <section className="pxh-order-info-card">

                  <h3>Thống kê mua hàng</h3>

                  <p>Tổng số đơn hàng</p>

                  <h2>{detail.totalOrders}</h2>

                  <p>Giá trị đơn hàng đã hoàn thành</p>

                  <h2 className="pxh-customer-total">

                    {formatPrice(
                      detail.completedOrderValue
                    )}

                  </h2>

                </section>

              </div>

              {/* Lịch sử đặt hàng */}
              <h3>10 đơn hàng gần nhất</h3>

              {detail.orders.length === 0 ? (

                <p className="pxh-crud-empty">
                  Khách hàng chưa có đơn hàng.
                </p>

              ) : (

                <div className="pxh-crud-table-wrapper">

                  <table className="pxh-crud-table">

                    <thead>
                      <tr>
                        <th>Mã đơn</th>
                        <th>Ngày đặt</th>
                        <th>Tổng tiền</th>
                        <th>Thanh toán</th>
                        <th>Trạng thái</th>
                      </tr>
                    </thead>

                    <tbody>

                      {detail.orders.map((order) => (

                        <tr key={order.id}>

                          <td>#{order.id}</td>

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
                              {ORDER_STATUS_LABELS[
                                order.status
                              ]}
                            </span>
                          </td>

                        </tr>

                      ))}

                    </tbody>

                  </table>

                </div>

              )}

            </div>

          )}

          {/* Lỗi tải chi tiết */}
          {modalError && (
            <p
              className="pxh-crud-error"
              role="alert"
            >
              {modalError}
            </p>
          )}

          {/* Footer Modal */}
          <div className="pxh-modal-footer">

            <button
              type="button"
              className="pxh-crud-secondary"
              disabled={detailLoading}
              onClick={closeModal}
            >
              Đóng
            </button>

          </div>

        </AdminModal>

      )}

    </div>
  );
}