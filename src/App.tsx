
// Import Hook quản lý state của React
import { useState } from "react";

// Import các component giao diện
import Header from "./components/Header";
import Banner from "./components/Banner";
import CategoryList from "./components/CategoryList";
import SearchBar from "./components/SearchBar";
import ProductList from "./components/ProductList";
import CartPanel from "./components/CartPanel";
import Footer from "./components/Footer";

// Import dữ liệu sản phẩm
import { products } from "./data/products";
import type { Product } from "./data/products";

// Import các hàm xử lý sản phẩm từ Lab 2
import {
  filterProducts,
  getCategories
} from "./utils/product";

import type { SortOrder } from "./utils/product";

// Import các hàm xử lý giỏ hàng từ Lab 2
import {
  addToCart,
  countItems,
  removeFromCart,
  updateQuantity
} from "./utils/cart";

import type { CartItem } from "./utils/cart";

// Import CSS
import "./App.css";

function App() {

  // ==========================================
  // 1. KHAI BÁO 5 STATE
  // ==========================================

  // Danh sách sản phẩm trong giỏ hàng
  const [cart, setCart] = useState<CartItem[]>([]);

  // Từ khóa tìm kiếm sản phẩm
  const [keyword, setKeyword] = useState("");

  // Danh mục đang được chọn
  const [category, setCategory] = useState("");

  // Kiểu sắp xếp sản phẩm
  const [sort, setSort] = useState<SortOrder | "">("");

  // Trạng thái mở hoặc đóng giỏ hàng
  const [showCart, setShowCart] = useState(false);


  // ==========================================
  // 2. XỬ LÝ DANH SÁCH SẢN PHẨM
  // ==========================================

  // Lọc sản phẩm theo các state hiện tại
  const visibleProducts = filterProducts(products, {
    keyword,
    category: category || undefined,
    sort: sort || undefined,
  });

  // Sản phẩm giá tối đa 300.000 đ từ Lab 2
  const cheapProducts = filterProducts(products, {
    maxPrice: 300000,
    sort: "asc"
  });

  // Sản phẩm điện tử từ Lab 2
  const electronics = filterProducts(products, {
    category: "Điện tử"
  });

  // Sản phẩm sắp hết hàng từ Lab 2
  const lowStockProducts = products.filter(
    (p) => p.stock >= 1 && p.stock <= 5
  );

  // Kiểm tra người dùng đang tìm kiếm,
  // lọc danh mục hoặc sắp xếp hay không
  const isFiltering =
    keyword.trim() !== "" ||
    category !== "" ||
    sort !== "";


  // ==========================================
  // 3. CÁC HÀM XỬ LÝ SỰ KIỆN
  // ==========================================

  // Thêm sản phẩm vào giỏ hàng
  const handleAdd = (product: Product) => {

    // Không cho thêm sản phẩm hết hàng
    if (product.stock <= 0) return;

    // Cập nhật giỏ hàng từ state trước đó
    setCart((prev) => {

      // Tìm sản phẩm đã tồn tại trong giỏ
      const existing = prev.find(
        (item) => item.product.id === product.id
      );

      // Không cho thêm vượt quá số lượng tồn kho
      if (existing && existing.quantity >= product.stock) {
        return prev;
      }

      // Sử dụng lại hàm addToCart của Lab 2
      return addToCart(prev, product);
    });

    // Tự động mở giỏ hàng sau khi thêm
    setShowCart(true);
  };


  // Thay đổi số lượng sản phẩm trong giỏ
  const handleChangeQuantity = (
    productId: number,
    quantity: number
  ) => {

    setCart((prev) => {

      // Tìm sản phẩm cần thay đổi
      const item = prev.find(
        (p) => p.product.id === productId
      );

      // Không cập nhật nếu sản phẩm không tồn tại
      if (!item) return prev;

      // Giới hạn số lượng tối đa bằng tồn kho
      const safeQuantity = Math.min(
        quantity,
        item.product.stock
      );

      // Sử dụng hàm updateQuantity của Lab 2
      return updateQuantity(
        prev,
        productId,
        safeQuantity
      );

    });
  };


  // Xóa sản phẩm khỏi giỏ hàng
  const handleRemove = (productId: number) => {

    // Sử dụng hàm removeFromCart của Lab 2
    setCart((prev) =>
      removeFromCart(prev, productId)
    );

  };


  // ==========================================
  // 4. HIỂN THỊ GIAO DIỆN
  // ==========================================

  return (
    <>

      {/* Header nhận tổng số lượng sản phẩm */}
      <Header
        cartCount={countItems(cart)}
        onCartClick={() =>
          setShowCart((prev) => !prev)
        }
      />

      <main>

        {/* Giữ nguyên Banner của Lab 1 */}
        <Banner />

        {/* Giữ nguyên danh mục của Lab 1 */}
        <CategoryList />

        <div id="products" className="product-sections">

          {/* Thanh tìm kiếm, lọc và sắp xếp */}
          <SearchBar
            keyword={keyword}
            category={category}
            sort={sort}
            categories={getCategories(products)}
            onKeywordChange={setKeyword}
            onCategoryChange={setCategory}
            onSortChange={setSort}
          />

          {/* Danh sách sản phẩm chính */}
          <ProductList
            title={isFiltering
              ? "Kết quả tìm kiếm"
              : "Sản phẩm nổi bật"
            }
            items={visibleProducts}
            onAdd={handleAdd}
          />

          {/* Giữ các khu vực sản phẩm của Lab 2 */}
          {/* Chỉ hiển thị khi không tìm kiếm hoặc lọc */}
          {!isFiltering && (
            <>

              <ProductList
                title="Giá dưới 300.000 đ"
                items={cheapProducts}
                onAdd={handleAdd}
              />

              <ProductList
                title="Đồ điện tử"
                items={electronics}
                onAdd={handleAdd}
              />

              <ProductList
                title="Sản phẩm sắp hết hàng"
                items={lowStockProducts}
                onAdd={handleAdd}
              />

            </>
          )}

        </div>

      </main>

      {/* Chỉ hiển thị CartPanel khi showCart = true */}
      {showCart && (
        <CartPanel
          items={cart}
          onChangeQuantity={handleChangeQuantity}
          onRemove={handleRemove}
          onClose={() => setShowCart(false)}
        />
      )}

      {/* Giữ nguyên Footer */}
      <Footer />

    </>
  );
}

export default App;
