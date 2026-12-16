// Kiểu dữ liệu truyền vào component
type Props = {
    password: string;
  };
  
  // Component đánh giá độ mạnh mật khẩu
  export default function PasswordStrength({
    password,
  }: Props) {
    // Không hiển thị khi chưa nhập mật khẩu
    if (!password) return null;
  
    // Các điều kiện đánh giá mật khẩu
    const conditions = [
      password.length >= 8,
      /[a-z]/.test(password),
      /[A-Z]/.test(password),
      /[0-9]/.test(password),
      /[^A-Za-z0-9\s]/.test(password),
    ];
  
    // Tính điểm mật khẩu
    const score = conditions.filter(Boolean).length;
  
    // Xác định mức độ
    const level =
      password.length < 8 || score <= 2
        ? 1
        : score <= 4
          ? 2
          : 3;
  
    // Nội dung hiển thị
    const labels = [
      "",
      "Mật khẩu yếu",
      "Mật khẩu khá ổn",
      "Mật khẩu mạnh",
    ];
  
    return (
      <div
        className={`pxh-strength level-${level}`}
        aria-live="polite"
      >
        {/* Ba thanh biểu thị độ mạnh */}
        <div className="pxh-strength-bars">
          {[1, 2, 3].map((item) => (
            <span
              key={item}
              className={item <= level ? "active" : ""}
            />
          ))}
        </div>
  
        {/* Nội dung mức độ mật khẩu */}
        <small>{labels[level]}</small>
      </div>
    );
  }