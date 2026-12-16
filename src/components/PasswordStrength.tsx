// Kiểu dữ liệu Props
type Props = {
  password: string;
};

// Component đánh giá độ mạnh mật khẩu
export default function PasswordStrength({
  password,
}: Props) {

  // Không hiển thị nếu chưa nhập
  if (!password) return null;

  // Tính điểm độ mạnh
  let score = 0;

  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[a-z]/.test(password)) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  // Kiểm tra các yêu cầu cơ bản
  const valid =
    password.length >= 8 &&
    /[A-Za-z]/.test(password) &&
    /\d/.test(password);

  // Xác định mức độ
  const level = !valid
    ? 1
    : score >= 5
      ? 3
      : 2;

  const labels = [
    "",
    "Mật khẩu yếu",
    "Mật khẩu khá ổn",
    "Mật khẩu mạnh",
  ];

  const colors = [
    "",
    "#dc2626",
    "#eab308",
    "#16a34a",
  ];

  return (
    <div className="pxh-password-strength">

      <div className="pxh-strength-bars">

        {[1, 2, 3].map((segment) => (

          <span
            key={segment}
            style={{
              backgroundColor:
                segment <= level
                  ? colors[level]
                  : "#e2e8f0",
            }}
          />

        ))}

      </div>

      <small
        style={{ color: colors[level] }}
        aria-live="polite"
      >
        {labels[level]}
      </small>

    </div>
  );
}