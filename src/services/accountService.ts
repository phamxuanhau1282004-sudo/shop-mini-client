// Import Axios instance
import { api } from "./api";

// Import kiểu dữ liệu người dùng
import type { User } from "../types/auth";

// Kiểu dữ liệu cập nhật thông tin
export type ProfileInput = {
  fullName: string;
  phone: string;
  address: string;
};

// Kiểu dữ liệu đổi mật khẩu
export type ChangePasswordInput = {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
};

// API cập nhật thông tin
export async function updateProfile(
  input: ProfileInput
): Promise<User> {

  const res = await api.patch<User>(
    "/account/profile",
    input
  );

  return res.data;
}

// API đổi mật khẩu
export async function changePassword(
  input: ChangePasswordInput
): Promise<void> {

  await api.put("/account/password", input);

}

// API tải ảnh đại diện
export async function uploadAvatar(
  file: File
): Promise<User> {

  // Tạo FormData chứa hình ảnh
  const formData = new FormData();

  formData.append("avatar", file);

  const res = await api.post<User>(
    "/account/avatar",
    formData
  );

  return res.data;
}