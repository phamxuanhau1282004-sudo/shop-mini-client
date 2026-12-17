import { api } from "./api";

import type { Order } from "../types/api";

// Tạo đường dẫn thanh toán
export async function createPaymentLink(
  orderId: number
): Promise<{ checkoutUrl: string }> {

  const res = await api.post<{
    checkoutUrl: string;
  }>(
    `/payments/${orderId}/link`,
    {},
    { timeout: 30000 }
  );

  return res.data;
}

// Đồng bộ trạng thái với payOS
export async function syncPayment(
  orderId: number
): Promise<Order> {

  const res = await api.post<Order>(
    `/payments/${orderId}/sync`,
    {},
    { timeout: 30000 }
  );

  return res.data;
}

// Hủy thanh toán
export async function cancelPayment(
  orderId: number
): Promise<Order> {

  const res = await api.post<Order>(
    `/payments/${orderId}/cancel`,
    {},
    { timeout: 30000 }
  );

  return res.data;
}