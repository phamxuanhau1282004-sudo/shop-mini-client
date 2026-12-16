// Import Hook sử dụng Context
import { useContext } from "react";

// Import AuthContext
import { AuthContext }
  from "../context/auth-context";

// Hook sử dụng thông tin xác thực
export function useAuth() {

  // Lấy dữ liệu từ AuthContext
  const context = useContext(AuthContext);

  // Kiểm tra component có nằm trong AuthProvider không
  if (!context) {
    throw new Error(
      "useAuth phải được dùng bên trong AuthProvider"
    );
  }

  // Trả về thông tin và chức năng xác thực
  return context;
}