// Import Hook React
import { useState } from "react";

// Import thanh đánh giá mật khẩu
import PasswordStrength from "./PasswordStrength";

// Kiểu dữ liệu của ô mật khẩu
type Props = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete?: string;
  showStrength?: boolean;
  disabled?: boolean;
};

// Component nhập mật khẩu
export default function PasswordInput({
  id,
  label,
  value,
  onChange,
  autoComplete = "current-password",
  showStrength = false,
  disabled = false,
}: Props) {
  // Quản lý trạng thái ẩn/hiện
  const [visible, setVisible] = useState(false);

  return (
    <div className="pxh-auth-field">
      {/* Nhãn ô nhập */}
      <label htmlFor={id}>{label}</label>

      <div className="pxh-password-wrap">
        {/* Ô nhập mật khẩu */}
        <input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          placeholder={label}
          autoComplete={autoComplete}
          required
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
        />

        {/* Nút ẩn/hiện mật khẩu */}
        <button
          className="pxh-password-toggle"
          type="button"
          aria-label={
            visible ? "Ẩn mật khẩu" : "Hiện mật khẩu"
          }
          aria-pressed={visible}
          onClick={() => setVisible(!visible)}
        >
          {visible ? "Ẩn" : "Hiện"}
        </button>
      </div>

      {/* Thanh độ mạnh mật khẩu */}
      {showStrength && (
        <PasswordStrength password={value} />
      )}
    </div>
  );
}