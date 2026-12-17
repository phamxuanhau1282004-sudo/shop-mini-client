import { useState, useEffect } from "react";

import type { Order } from "../types/api";

import {
  createPaymentLink,
  syncPayment,
  cancelPayment,
} from "../services/paymentService";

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
  // CHUYỂN SANG TRANG PAYOS
  // ==========================================

  const handlePay = async () => {

    setBusy(true);
    setError("");

    try {

      const result = await createPaymentLink(order.id);

      // Mở trang thanh toán
      window.location.assign(result.checkoutUrl);

    } catch (err) {

      setError(getErrorMessage(err));

    } finally {

      setBusy(false);

    }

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
            Sử dụng ứng dụng ngân hàng để quét mã QR
            trên trang thanh toán payOS.
          </p>

          <div className="pxh-payment-actions">

            <button
              className="btn"
              disabled={busy}
              onClick={handlePay}
            >
              Thanh toán với payOS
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