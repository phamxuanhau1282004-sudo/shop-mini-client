// Import kiểu dữ liệu React
import type { ReactNode } from "react";

// Import CSS riêng cho trang xác thực
import "../styles/auth.css";

// Kiểu dữ liệu truyền vào component
type Props = {
  children: ReactNode;
};

// Layout dùng chung cho đăng nhập và đăng ký
export default function AuthLayout({
  children,
}: Props) {
  return (
    <div className="container pxh-auth">
      <div className="pxh-auth-shell">

        {/* Khung ảnh minh họa bên trái */}
        <aside className="pxh-auth-banner">
          <div className="pxh-banner-content">

            <div className="pxh-auth-brand">
              Shop <span>PXH</span>
            </div>

            <h2>
              Mua sắm thông minh.
              <br />
              <span>Nâng tầm cuộc sống.</span>
            </h2>

            <p>
              Khám phá những sản phẩm chất lượng
              và trải nghiệm mua sắm tiện lợi.
            </p>

          </div>
        </aside>

        {/* Nội dung form bên phải */}
        <section className="pxh-auth-panel">
          {children}
        </section>

      </div>
    </div>
  );
}