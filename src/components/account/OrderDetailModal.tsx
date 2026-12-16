import { useEffect, useState, useRef } from "react";

import type { Order } from "../../types/api";

import { getOrderById } from "../../services/orderService";

import { getErrorMessage } from "../../services/api";

import { formatPrice } from "../../utils/format";

import {
  ORDER_STATUS_LABELS,
} from "../../utils/orderStatus";

type Props = {
  orderId: number;
  onClose: () => void;
};

export default function OrderDetailModal({
  orderId,
  onClose,
}: Props) {

  const dialogRef = useRef<HTMLDialogElement>(null);

  const [order, setOrder] = useState<Order | null>(null);

  const [error, setError] = useState("");

  // Mở Modal
  useEffect(() => {

    const dialog = dialogRef.current;

    if (dialog && !dialog.open) {
      dialog.showModal();
    }

  }, []);

  // Lấy chi tiết đơn hàng
  useEffect(() => {

    let active = true;

    getOrderById(orderId)

      .then((data) => {
        if (active) setOrder(data);
      })

      .catch((err) => {
        if (active) {
          setError(getErrorMessage(err));
        }
      });

    return () => {
      active = false;
    };

  }, [orderId]);

  return (
    <dialog
      ref={dialogRef}
      className="pxh-order-dialog"
      aria-labelledby="pxh-order-dialog-title"
      onClose={onClose}
      onClick={(e) => {

        if (e.target === e.currentTarget) {
          onClose();
        }

      }}
    >

      <div className="pxh-order-dialog-inner">

        <div className="pxh-order-dialog-header">

          <h3 id="pxh-order-dialog-title">
            Chi tiết đơn hàng #{orderId}
          </h3>

          <button
            type="button"
            aria-label="Đóng"
            className="pxh-close-button"
            onClick={onClose}
          >
            ×
          </button>

        </div>

        {error && (
          <p className="pxh-account-error">{error}</p>
        )}

        {!error && !order && (
          <p>Đang tải chi tiết đơn hàng...</p>
        )}

        {order && (

          <>

            <p>
              Ngày đặt:{" "}
              {new Date(order.createdAt)
                .toLocaleString("vi-VN")}
            </p>

            <p>
              Trạng thái:{" "}
              <strong>
                {ORDER_STATUS_LABELS[
                  order.status as keyof typeof ORDER_STATUS_LABELS
                ] ?? order.status}
              </strong>
            </p>

            <div className="pxh-order-address">

              <h4>Thông tin giao hàng</h4>

              <p>Người nhận: {order.customerName}</p>

              <p>Số điện thoại: {order.phone}</p>

              <p>Địa chỉ: {order.address}</p>

            </div>

            <h4>Sản phẩm đã đặt</h4>

            <div className="pxh-table-wrapper">

              <table className="pxh-order-table">

                <thead>
                  <tr>
                    <th>Sản phẩm</th>
                    <th>Đơn giá</th>
                    <th>SL</th>
                    <th>Thành tiền</th>
                  </tr>
                </thead>

                <tbody>

                  {order.items.map((item) => (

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

            <div className="pxh-modal-total">

              Tổng thanh toán

              <strong>
                {formatPrice(order.total)}
              </strong>

            </div>

          </>

        )}

        <div className="pxh-modal-footer">
          <button
            className="pxh-primary-button"
            onClick={onClose}
          >
            Đóng
          </button>
        </div>

      </div>

    </dialog>
  );
}