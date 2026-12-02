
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
  getCategories,
} from "./utils/product";

import type { SortOrder } from "./utils/product";

// Import các hàm xử lý giỏ hàng từ Lab 2
import {
  addToCart,
  countItems,
  removeFromCart,
  updateQuantity,
} from "./utils/cart";

import type { CartItem } from "./utils/cart";

// Import CSS
import "./App.css";

function App() {

  // ==========================================
  // 1. KHAI BÁO STATE
  // ==========================================

  // State 1: Danh sách sản phẩm trong giỏ hàng
  const [cart, setCart] = useState<CartItem[]>([]);

  // State 2: Từ khóa tìm kiếm
  const [keyword, setKeyword] = useState("");

  // State 3: Danh mục đang được chọn
  const [category, setCategory] = useState("");

  // State 4: Kiểu sắp xếp sản phẩm
  const [sort, setSort] = useState<SortOrder | "">("");

  // State 5: Trạng thái mở hoặc đóng giỏ hàng
  const [showCart, setShowCart] = useState(false);

  // State 6: Chỉ hiển thị sản phẩm còn hàng
  // Bài tập 2
  const [inStockOnly, setInStockOnly] = useState(false);


  // ==========================================
  // 2. XỬ LÝ DANH SÁCH SẢN PHẨM
  // ==========================================

  // Bài tập 2: Lọc sản phẩm còn hàng
  // Nếu checkbox được chọn thì chỉ lấy stock > 0
  // Nếu không được chọn thì lấy toàn bộ sản phẩm
  const availableProducts = inStockOnly
    ? products.filter((p) => p.stock > 0)
    : products;

  // Tìm kiếm, lọc danh mục và sắp xếp sản phẩm
  const visibleProducts = filterProducts(
    availableProducts,
    {
      keyword,
      category: category || undefined,
      sort: sort || undefined,
    }
  );

  // Danh sách sản phẩm giá tối đa 300.000 đ
  const cheapProducts = filterProducts(products, {
    maxPrice: 300000,
    sort: "asc",
  });

  // Danh sách sản phẩm thuộc danh mục Điện tử
  const electronics = filterProducts(products, {
    category: "Điện tử",
  });

  // Danh sách sản phẩm sắp hết hàng
  const lowStockProducts = products.filter(
    (p) => p.stock >= 1 && p.stock <= 5
  );

  // Kiểm tra người dùng có đang tìm kiếm,
  // lọc, sắp xếp hoặc chọn checkbox không
  const isFiltering =
    keyword.trim() !== "" ||
    category !== "" ||
    sort !== "" ||
    inStockOnly;


  // ==========================================
  // 3. CÁC HÀM XỬ LÝ GIỎ HÀNG
  // ==========================================

  // Hàm thêm sản phẩm vào giỏ hàng
  const handleAdd = (product: Product) => {

    // Không cho thêm sản phẩm hết hàng
    if (product.stock <= 0) return;

    // Cập nhật giỏ hàng dựa trên state trước đó
    setCart((prev) => {

      // Kiểm tra sản phẩm đã tồn tại trong giỏ
      const existing = prev.find(
        (item) => item.product.id === product.id
      );

      // Không cho thêm vượt số lượng tồn kho
      if (
        existing &&
        existing.quantity >= product.stock
      ) {
        return prev;
      }

      // Sử dụng hàm addToCart từ Lab 2
      return addToCart(prev, product);
    });

    // Tự động mở giỏ hàng sau khi thêm
    setShowCart(true);
  };


  // Hàm tăng hoặc giảm số lượng sản phẩm
  const handleChangeQuantity = (
    productId: number,
    quantity: number
  ) => {

    setCart((prev) => {

      // Tìm sản phẩm trong giỏ hàng
      const item = prev.find(
        (p) => p.product.id === productId
      );

      // Không xử lý nếu sản phẩm không tồn tại
      if (!item) return prev;

      // Giới hạn số lượng bằng tồn kho
      const safeQuantity = Math.min(
        quantity,
        item.product.stock
      );

      // Cập nhật số lượng bằng hàm của Lab 2
      return updateQuantity(
        prev,
        productId,
        safeQuantity
      );
    });
  };


  // Hàm xóa một sản phẩm khỏi giỏ hàng
  const handleRemove = (productId: number) => {

    // Sử dụng hàm removeFromCart từ Lab 2
    setCart((prev) =>
      removeFromCart(prev, productId)
    );
  };


  // Bài tập 1: Hàm xóa toàn bộ giỏ hàng
  const handleClear = () => {

    // Cập nhật giỏ hàng thành mảng rỗng
    setCart([]);
  };


  // ==========================================
  // 4. HIỂN THỊ GIAO DIỆN
  // ==========================================

  return (
    <>

      {/* Header hiển thị số lượng trong giỏ */}
      <Header
        cartCount={countItems(cart)}
        onCartClick={() =>
          setShowCart((prev) => !prev)
        }
      />

      <main>

        {/* Banner từ Lab 1 */}
        <Banner />

        {/* Danh mục sản phẩm từ Lab 1 */}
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
            inStockOnly={inStockOnly}
            onInStockOnlyChange={setInStockOnly}
          />

          {/* Danh sách sản phẩm chính */}
          <ProductList
            title={
              isFiltering
                ? "Kết quả tìm kiếm"
                : "Sản phẩm nổi bật"
            }
            items={visibleProducts}
            onAdd={handleAdd}
          />

          {/* Giữ nguyên các khu vực sản phẩm Lab 2 */}
          {/* Chỉ hiển thị khi không sử dụng bộ lọc */}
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

      {/* Chỉ hiển thị giỏ hàng khi showCart = true */}
      {showCart && (
        <CartPanel
          items={cart}
          onChangeQuantity={handleChangeQuantity}
          onRemove={handleRemove}
          onClose={() => setShowCart(false)}
          onClear={handleClear}
        />
      )}

      {/* Footer từ Lab 1 */}
      <Footer />

    </>
  );
}

export default App;
