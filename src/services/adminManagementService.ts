// Import Axios instance
import { api } from "./api";

// Import các kiểu dữ liệu
import type {
  AdminOrder,
  AdminOrderDetail,
  AdminOrderQuery,
  AdminOrderStatus,
  AdminCustomer,
  AdminCustomerDetail,
  AdminCustomerQuery,
  PageResult,
} from "../types/admin-management";

// Lấy danh sách đơn hàng
export async function getAdminOrders(
  query: AdminOrderQuery
) {

  const res = await api.get<
    PageResult<AdminOrder>
  >("/admin/orders", {
    params: query,
  });

  return res.data;
}

// Lấy chi tiết đơn hàng
export async function getAdminOrderById(
  id: number
) {

  const res = await api.get<AdminOrderDetail>(
    `/admin/orders/${id}`
  );

  return res.data;
}

// Cập nhật trạng thái đơn hàng
export async function updateAdminOrderStatus(
  id: number,
  status: AdminOrderStatus
) {

  // Tiếp tục sử dụng API của Lab 6
  await api.patch(
    `/orders/${id}/status`,
    { status }
  );
}

// Lấy danh sách khách hàng
export async function getAdminCustomers(
  query: AdminCustomerQuery
) {

  const res = await api.get<
    PageResult<AdminCustomer>
  >("/admin/customers", {
    params: query,
  });

  return res.data;
}

// Lấy chi tiết khách hàng
export async function getAdminCustomerById(
  id: number
) {

  const res = await api.get<AdminCustomerDetail>(
    `/admin/customers/${id}`
  );

  return res.data;
}
// ==========================================
// KIỂM TRA GIAO DỊCH THANH TOÁN PAYOS
// ==========================================

export async function syncAdminOrderPayment(
  id: number
) {

  // Yêu cầu Backend đối soát trực tiếp với payOS
  await api.post(

    `/payments/${id}/sync`,

    {},

    {
      timeout: 30000,
    }

  );

}