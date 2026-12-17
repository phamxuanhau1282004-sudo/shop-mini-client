import { useState, useEffect } from "react";

import type { Order } from "../types/api";

import {
  syncPayment,
  cancelPayment,
} from "../services/paymentService";

// Import công cụ điều hướng
import { useNavigate } from "react-router";

import { getErrorMessage } from "../services/api";

import { formatPrice } from "../utils/format";

import "../styles/payment.css";

type Props = {
  order: Order;
  onUpdate: (order: Order) => void;
};

export default function PayOSPayment({
  order,
  onUpdate,
}: Props) {

  // Hook chuyển trang
  const navigate = useNavigate();

  const [busy, setBusy] = useState(false);

  const [error, setError] = useState("");

  // ==========================================
  // TỰ ĐỘNG KIỂM TRA GIAO DỊCH
  // ==========================================

  useEffect(() => {

    if (
      order.paymentStatus !== "unpaid" ||
      order.status !== "pending"
    ) {
      return;
    }

    let active = true;
    let running = false;

    const checkPayment = async () => {

      if (!active || running) return;

      running = true;

      try {

        const updated = await syncPayment(order.id);

        if (
          active &&
          (
            updated.paymentStatus !== order.paymentStatus ||
            updated.status !== order.status
          )
        ) {

          onUpdate(updated);

        }

      } catch {

        // Có thể kiểm tra lại bằng nút thủ công

      } finally {

        running = false;

      }

    };

    void checkPayment();

    // Kiểm tra sau mỗi 10 giây
    const timer = window.setInterval(
      checkPayment,
      10000
    );

    return () => {

      active = false;

      window.clearInterval(timer);

    };

  }, [
    order.id,
    order.status,
    order.paymentStatus,
    onUpdate,
  ]);

// ==========================================
// CHUYỂN ĐẾN TRANG THANH TOÁN SHOP PXH
// ==========================================

const handlePay = () => {

  // Kiểm tra đơn hàng còn được thanh toán
  if (
    order.status !== "pending" ||
    order.paymentStatus !== "unpaid"
  ) {

    return;

  }

  // Chuyển đến trang thanh toán nội bộ
  navigate(`/payment/${order.id}`);

};

  // ==========================================
  // KIỂM TRA THỦ CÔNG
  // ==========================================

  const handleSync = async () => {

    setBusy(true);
    setError("");

    try {

      const updated = await syncPayment(order.id);

      onUpdate(updated);

    } catch (err) {

      setError(getErrorMessage(err));

    } finally {

      setBusy(false);

    }

  };

  // ==========================================
  // HỦY THANH TOÁN
  // ==========================================

  const handleCancel = async () => {

    if (!confirm("Bạn có muốn hủy đơn hàng này không?")) {
      return;
    }

    setBusy(true);
    setError("");

    try {

      const updated = await cancelPayment(order.id);

      onUpdate(updated);

    } catch (err) {

      setError(getErrorMessage(err));

    } finally {

      setBusy(false);

    }

  };

  return (
    <section className="pxh-payment-card">

      <h2>Thanh toán đơn hàng #{order.id}</h2>

      <div className="pxh-payment-amount">

        Tổng thanh toán

        <strong>
          {formatPrice(order.total)}
        </strong>

      </div>

      {/* Đã thanh toán */}
      {order.paymentStatus === "paid" && (
        <div className="pxh-payment-success">
          ✓ Thanh toán thành công
        </div>
      )}

      {/* Đơn cần hoàn tiền */}
      {order.paymentStatus === "refund_required" && (
        <div className="pxh-payment-waiting">
          Đơn hàng cần được đối soát và hoàn tiền.
        </div>
      )}

      {/* Đã hoàn tiền */}
      {order.paymentStatus === "refunded" && (
        <div className="pxh-payment-success">
          Đơn hàng đã được hoàn tiền.
        </div>
      )}

      {/* Đã hủy */}
      {order.status === "cancelled" && (
        <p>Đơn hàng đã bị hủy.</p>
      )}

      {/* Chờ thanh toán */}
      {order.status === "pending" &&
       order.paymentStatus === "unpaid" && (

        <>

          <div className="pxh-payment-waiting">
            ◷ Đang chờ thanh toán
          </div>

          <p>
            Đơn hàng chưa được thanh toán.
            Bạn có thể tiếp tục thanh toán trực tiếp trên Shop PXH.
          </p>

          <div className="pxh-payment-actions">

            <button
              className="btn"
              disabled={busy}
              onClick={handlePay}
            >
              Tiếp tục thanh toán
            </button>

            <button
              className="pxh-payment-secondary"
              disabled={busy}
              onClick={handleSync}
            >
              Kiểm tra thanh toán
            </button>

            <button
              className="pxh-payment-cancel"
              disabled={busy}
              onClick={handleCancel}
            >
              Hủy đơn hàng
            </button>

          </div>

        </>

      )}

      {error && (
        <p className="error">{error}</p>
      )}

    </section>
  );
}