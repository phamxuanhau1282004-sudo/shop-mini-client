// Import Hook React
import {
    useEffect,
    useState,
  } from "react";
  
  // Import API Dashboard
  import {
    getDashboardStats
  } from "../../services/dashboardService";
  
  // Import kiểu dữ liệu
  import type {
    DashboardStats,
    DashboardOrderStatus,
  } from "../../types/dashboard";
  
  // Import hàm xử lý lỗi
  import {
    getErrorMessage
  } from "../../services/api";
  
  // Import hàm định dạng tiền
  import {
    formatPrice
  } from "../../utils/format";
  
  // Khai báo thông tin trạng thái đơn hàng
  const statusConfig: {
    key: DashboardOrderStatus;
    label: string;
  }[] = [
    {
      key: "pending",
      label: "Chờ xác nhận",
    },
    {
      key: "confirmed",
      label: "Đã xác nhận",
    },
    {
      key: "shipping",
      label: "Đang giao hàng",
    },
    {
      key: "done",
      label: "Hoàn thành",
    },
    {
      key: "cancelled",
      label: "Đã hủy",
    },
  ];
  
  // Component Dashboard
  export default function DashboardPage() {
  
    // State lưu dữ liệu Dashboard
    const [data, setData] =
      useState<DashboardStats | null>(null);
  
    // State lưu lỗi
    const [error, setError] =
      useState("");
  
    // State hỗ trợ tải lại dữ liệu
    const [reload, setReload] =
      useState(0);
  
    // ==========================================
    // 1. TẢI DỮ LIỆU DASHBOARD
    // ==========================================
  
    useEffect(() => {
  
      let active = true;
  
      getDashboardStats()
  
        .then((result) => {
          if (active) {
            setData(result);
          }
        })
  
        .catch((err) => {
          if (active) {
            setError(getErrorMessage(err));
          }
        });
  
      // Không cập nhật component đã bị hủy
      return () => {
        active = false;
      };
  
    }, [reload]);
  
    // Hàm tải lại dữ liệu
    const handleReload = () => {
      setError("");
      setData(null);
      setReload((prev) => prev + 1);
    };
  
    // ==========================================
    // 2. TRẠNG THÁI LỖI
    // ==========================================
  
    if (error) {
      return (
        <div
          className="pxh-dashboard-error"
          role="alert"
        >
          <p>{error}</p>
  
          <button
            className="btn"
            onClick={handleReload}
          >
            Thử lại
          </button>
        </div>
      );
    }
  
    // ==========================================
    // 3. TRẠNG THÁI ĐANG TẢI
    // ==========================================
  
    if (!data) {
      return (
        <div className="pxh-dashboard-loading">
          Đang tải dữ liệu Dashboard...
        </div>
      );
    }
  
    // ==========================================
    // 4. DANH SÁCH THẺ THỐNG KÊ
    // ==========================================
  
    const stats = [
      {
        title: "Tổng sản phẩm",
        value: data.totalProducts,
        icon: "📦",
        color: "blue",
      },
      {
        title: "Tổng danh mục",
        value: data.totalCategories,
        icon: "▤",
        color: "purple",
      },
      {
        title: "Tổng đơn hàng",
        value: data.totalOrders,
        icon: "🛍",
        color: "orange",
      },
      {
        title: "Tổng khách hàng",
        value: data.totalCustomers,
        icon: "♙",
        color: "green",
      },
    ];
  
    // ==========================================
    // 5. GIAO DIỆN DASHBOARD
    // ==========================================
  
    return (
      <div className="pxh-dashboard">
  
        {/* Tiêu đề và nút tải lại */}
        <div className="pxh-dashboard-heading">
  
          <div>
            <h1>Tổng quan hệ thống</h1>
  
            <p>
              Thống kê hoạt động của Shop PXH.
            </p>
          </div>
  
          <button
            className="pxh-dashboard-refresh"
            type="button"
            onClick={handleReload}
          >
            ↻ Làm mới
          </button>
  
        </div>
  
        {/* =====================================
            THẺ THỐNG KÊ
            ===================================== */}
  
        <div className="pxh-stats-grid">
  
          {stats.map((stat) => (
  
            <div
              key={stat.title}
              className="pxh-stat-card"
            >
  
              <div
                className={
                  `pxh-stat-icon ${stat.color}`
                }
              >
                {stat.icon}
              </div>
  
              <div>
                <p>{stat.title}</p>
  
                <h2>
                  {stat.value.toLocaleString("vi-VN")}
                </h2>
              </div>
  
            </div>
  
          ))}
  
        </div>
  
        {/* =====================================
            THỐNG KÊ GIÁ TRỊ ĐƠN VÀ ĐƠN CHỜ
            ===================================== */}
  
        <div className="pxh-summary-grid">
  
          <div className="pxh-sales-card">
            <p>Giá trị đơn hàng đã hoàn thành</p>
  
            <h2>
              {formatPrice(
                data.completedOrderValue
              )}
            </h2>
          </div>
  
          <div className="pxh-pending-card">
            <p>Đơn hàng đang chờ xác nhận</p>
  
            <h2>{data.pendingOrders}</h2>
          </div>
  
        </div>
  
        {/* =====================================
            THỐNG KÊ TRẠNG THÁI ĐƠN HÀNG
            ===================================== */}
  
        <div className="pxh-dashboard-grid">
  
          <section className="pxh-dashboard-card">
  
            <h3>Trạng thái đơn hàng</h3>
  
            {statusConfig.map((status) => {
  
              const count =
                data.orderStatus[status.key];
  
              const percentage =
                data.totalOrders > 0
                  ? (count / data.totalOrders) * 100
                  : 0;
  
              return (
                <div
                  key={status.key}
                  className="pxh-progress-item"
                >
  
                  <div className="pxh-progress-info">
  
                    <span>{status.label}</span>
  
                    <strong>
                      {count} đơn
                    </strong>
  
                  </div>
  
                  <div
                    className="pxh-progress-track"
                    role="progressbar"
                    aria-label={status.label}
                    aria-valuenow={Math.round(percentage)}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
  
                    <div
                      className={
                        `pxh-progress-bar ${status.key}`
                      }
                      style={{
                        width: `${percentage}%`,
                      }}
                    />
  
                  </div>
  
                </div>
              );
            })}
  
          </section>
  
          {/* =================================
              SẢN PHẨM SẮP HẾT HÀNG
              ================================= */}
  
          <section className="pxh-dashboard-card">
  
            <h3>Sản phẩm sắp hết hàng</h3>
  
            <p className="pxh-dashboard-note">
              Sản phẩm có tồn kho từ 5 trở xuống.
            </p>
  
            {data.lowStockProducts.length === 0 ? (
  
              <p className="pxh-dashboard-empty">
                Không có sản phẩm sắp hết hàng.
              </p>
  
            ) : (
  
              data.lowStockProducts.map((product) => (
  
                <div
                  key={product.id}
                  className="pxh-stock-item"
                >
  
                  <div>
                    <strong>{product.name}</strong>
  
                    <small>
                      Mã sản phẩm: #{product.id}
                    </small>
                  </div>
  
                  <span
                    className={
                      product.stock === 0
                        ? "pxh-stock-danger"
                        : "pxh-stock-warning"
                    }
                  >
                    {product.stock === 0
                      ? "Hết hàng"
                      : `Còn ${product.stock}`}
                  </span>
  
                </div>
  
              ))
  
            )}
  
          </section>
  
        </div>
  
        {/* =====================================
            ĐƠN HÀNG GẦN ĐÂY
            ===================================== */}
  
        <section className="pxh-dashboard-card">
  
          <h3>Đơn hàng gần đây</h3>
  
          {data.recentOrders.length === 0 ? (
  
            <p className="pxh-dashboard-empty">
              Chưa có đơn hàng nào.
            </p>
  
          ) : (
  
            <div className="pxh-table-wrapper">
  
              <table className="pxh-dashboard-table">
  
                <thead>
                  <tr>
                    <th>Mã đơn</th>
                    <th>Khách hàng</th>
                    <th>Ngày đặt</th>
                    <th>Tổng tiền</th>
                    <th>Trạng thái</th>
                  </tr>
                </thead>
  
                <tbody>
  
                  {data.recentOrders.map((order) => (
  
                    <tr key={order.id}>
  
                      <td>#{order.id}</td>
  
                      <td>{order.customerName}</td>
  
                      <td>
                        {new Date(
                          order.createdAt
                        ).toLocaleDateString("vi-VN")}
                      </td>
  
                      <td>
                        {formatPrice(order.total)}
                      </td>
  
                      <td>
                        <span
                          className={
                            `pxh-order-status ${order.status}`
                          }
                        >
                          {statusConfig.find(
                            (item) =>
                              item.key === order.status
                          )?.label ?? order.status}
                        </span>
                      </td>
  
                    </tr>
  
                  ))}
  
                </tbody>
  
              </table>
  
            </div>
  
          )}
  
        </section>
  
      </div>
    );
  }