// Import Axios instance
import { api } from "./api";

// Import kiểu dữ liệu Dashboard
import type {
  DashboardStats
} from "../types/dashboard";

// Hàm lấy dữ liệu thống kê
export async function getDashboardStats():
  Promise<DashboardStats> {

  // Gọi API Backend
  const response =
    await api.get<DashboardStats>(
      "/dashboard/stats"
    );

  // Trả dữ liệu
  return response.data;
}