
// Import Axios instance
import { api } from "./api";

// Import kiểu dữ liệu
import type {
  Order,
  PayOSPaymentInfo,
} from "../types/api";

// ==========================================
// 1. TẠO HOẶC LẤY THÔNG TIN QR
// ==========================================

export async function createPaymentLink(
  orderId: number
): Promise<PayOSPaymentInfo> {

  const res = await api.post<PayOSPaymentInfo>(
    `/payments/${orderId}/link`,
    {},
    { timeout: 30000 }
  );

  return res.data;

}

// ==========================================
// 2. ĐỒNG BỘ TRẠNG THÁI THANH TOÁN
// ==========================================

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

// ==========================================
// 3. HỦY THANH TOÁN
// ==========================================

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
