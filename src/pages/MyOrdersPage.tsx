import { useEffect, useState } from "react";

import {
  getMyOrders,
} from "../services/orderService";

import type {
  OrderSummary,
} from "../services/orderService";

import { getErrorMessage } from "../services/api";

import { formatPrice } from "../utils/format";

import {
  ORDER_STATUS_LABELS,
} from "../utils/orderStatus";

import OrderDetailModal
  from "../components/account/OrderDetailModal";

const PAGE_SIZE = 8;

export default function MyOrdersPage() {

  const [orders, setOrders] =
    useState<OrderSummary[] | null>(null);

  const [error, setError] = useState("");

  // State tìm kiếm và bộ lọc
  const [keyword, setKeyword] = useState("");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  // State Modal chi tiết
  const [selectedId, setSelectedId] =
    useState<number | null>(null);

  // ==========================================
  // LẤY DANH SÁCH ĐƠN HÀNG
  // ==========================================

  useEffect(() => {

    let active = true;

    getMyOrders()

      .then((data) => {
        if (active) setOrders(data);
      })

      .catch((err) => {
        if (active) {
          setError(getErrorMessage(err));
        }
      });

    return () => {
      active = false;
    };

  }, []);

  // ==========================================
  // TÌM KIẾM VÀ LỌC ĐƠN HÀNG
  // ==========================================

  const filtered = (orders ?? []).filter((order) => {

    const search = keyword
      .trim()
      .replace(/^#/, "");

    const matchesKeyword =
      String(order.id).includes(search);

    const matchesStatus =
      status === "all" || order.status === status;

    return matchesKeyword && matchesStatus;

  });

  // ==========================================
  // SẮP XẾP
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
  // PHÂN TRANG
  // ==========================================

  const totalPages = Math.max(
    1,
    Math.ceil(filtered.length / PAGE_SIZE)
  );

  const currentPage = Math.min(page, totalPages);

  const items = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  return (
    <section className="pxh-account-content">

      <h3>Đơn hàng của tôi</h3>

      {/* Tìm kiếm, lọc và sắp xếp */}
      <div className="pxh-order-filters">

        <div className="pxh-search-box">

          <input
            placeholder="Tìm mã đơn hàng..."
            value={keyword}
            onChange={(e) => {
              setKeyword(e.target.value);
              setPage(1);
            }}
          />

          {keyword && (

            <button
              type="button"
              aria-label="Xóa tìm kiếm"
              onClick={() => {
                setKeyword("");
                setPage(1);
              }}
            >
              ×
            </button>

          )}

        </div>

        {/* Lọc trạng thái */}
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

              <option key={value} value={value}>
                {label}
              </option>

            ))}

        </select>

        {/* Sắp xếp */}
        <select
          value={sort}
          onChange={(e) => {
            setSort(e.target.value);
            setPage(1);
          }}
        >
          <option value="newest">Mới nhất</option>
          <option value="oldest">Cũ nhất</option>
          <option value="total_asc">Giá tăng dần</option>
          <option value="total_desc">Giá giảm dần</option>
        </select>

      </div>

      {error && (
        <p className="pxh-account-error">{error}</p>
      )}

      {!error && !orders && (
        <p>Đang tải đơn hàng...</p>
      )}

      {orders && filtered.length === 0 && (
        <p>Không tìm thấy đơn hàng.</p>
      )}

      {orders && filtered.length > 0 && (

        <>

          <p>Tìm thấy {filtered.length} đơn hàng.</p>

          <div className="pxh-table-wrapper">

            <table className="pxh-order-table">

              <thead>
                <tr>
                  <th>Mã đơn</th>
                  <th>Ngày đặt</th>
                  <th>Tổng tiền</th>
                  <th>Trạng thái</th>
                  <th>Thao tác</th>
                </tr>
              </thead>

              <tbody>

                {items.map((order) => (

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
                          `pxh-order-badge pxh-status-${order.status}`
                        }
                      >
                        {ORDER_STATUS_LABELS[
                          order.status as keyof typeof ORDER_STATUS_LABELS
                        ] ?? order.status}
                      </span>
                    </td>

                    <td>
                      <button
                        className="pxh-view-order"
                        onClick={() =>
                          setSelectedId(order.id)
                        }
                      >
                        Xem
                      </button>
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

          {/* Phân trang */}
          {totalPages > 1 && (

            <div className="pxh-order-pagination">

              <button
                disabled={currentPage <= 1}
                onClick={() => setPage(currentPage - 1)}
              >
                ← Trước
              </button>

              <span>
                Trang {currentPage}/{totalPages}
              </span>

              <button
                disabled={currentPage >= totalPages}
                onClick={() => setPage(currentPage + 1)}
              >
                Sau →
              </button>

            </div>

          )}

        </>

      )}

      {/* Modal xem chi tiết đơn hàng */}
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