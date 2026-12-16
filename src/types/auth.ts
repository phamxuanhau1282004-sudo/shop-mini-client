// Kiểu dữ liệu tài khoản người dùng
export type User = {
    id: number;                      // Mã người dùng
    fullName: string;                // Họ tên
    email: string;                   // Email
    role: "customer" | "admin";      // Vai trò
  };
  
  // Dữ liệu API trả về khi đăng ký hoặc đăng nhập
  export type AuthResponse = {
    user: User;                     // Thông tin tài khoản
    token: string;                  // JWT
  };