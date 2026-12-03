import { Outlet } from "react-router";
import Header from "./Header";
import Footer from "./Footer";

// Khung giao diện dùng chung cho tất cả các trang
export default function Layout() {
  return (
    <>
      {/* Header dùng chung */}
      <Header />

      <main>
        {/* Nội dung thay đổi theo đường dẫn URL */}
        <Outlet />
      </main>

      {/* Footer dùng chung */}
      <Footer />
    </>
  );
}