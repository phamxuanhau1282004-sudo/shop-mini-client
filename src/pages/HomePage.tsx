import { useEffect, useState } from "react";

// Import các component giao diện
import Banner from "../components/Banner";
import CategoryList from "../components/CategoryList";
import SearchBar from "../components/SearchBar";
import ProductList from "../components/ProductList";

// Import kiểu dữ liệu
import type { Product } from "../data/products";
import type { SortOrder } from "../utils/product";

// Import Service lấy dữ liệu
import { getProducts } from "../services/productService";

// Import các hàm xử lý Lab 2 và Lab 3
import {
  filterProducts,
  getCategories,
} from "../utils/product";

export default function HomePage() {

  // ==========================================
  // 1. STATE QUẢN LÝ DỮ LIỆU
  // ==========================================

  // Danh sách sản phẩm lấy từ API
  const [products, setProducts] = useState<Product[]>([]);

  // Trạng thái đang tải
  const [loading, setLoading] = useState(true);

  // Nội dung thông báo lỗi
  const [error, setError] = useState("");


  // ==========================================
  // 2. STATE TÌM KIẾM VÀ LỌC
  // ==========================================

  const [keyword, setKeyword] = useState("");

  const [category, setCategory] = useState("");

  const [sort, setSort] = useState<SortOrder | "">("");

  // Giữ checkbox còn hàng của Lab 3
  const [inStockOnly, setInStockOnly] = useState(false);


  // ==========================================
  // 3. GỌI API KHI MỞ TRANG
  // ==========================================

  useEffect(() => {

    // Tránh cập nhật state sau khi rời trang
    let active = true;

    getProducts()

      // Lấy dữ liệu thành công
      .then((data) => {
        if (active) setProducts(data);
      })

      // Xử lý khi có lỗi
      .catch((err: Error) => {
        if (active) setError(err.message);
      })

      // Kết thúc quá trình tải
      .finally(() => {
        if (active) setLoading(false);
      });

    // Cleanup khi rời component
    return () => {
      active = false;
    };

  }, []);


  // ==========================================
  // 4. KIỂM TRA TRẠNG THÁI
  // ==========================================

  if (loading) {
    return (
      <p className="container status">
        Đang tải sản phẩm...
      </p>
    );
  }

  if (error) {
    return (
      <p className="container status error">
        {error}
      </p>
    );
  }


  // ==========================================
  // 5. XỬ LÝ TÌM KIẾM VÀ LỌC
  // ==========================================

  // Chỉ hiện sản phẩm còn hàng nếu được chọn
  const availableProducts = inStockOnly
    ? products.filter((p) => p.stock > 0)
    : products;

  // Sử dụng hàm tìm kiếm không dấu từ Lab 3
  const visibleProducts = filterProducts(
    availableProducts,
    {
      keyword,
      category: category || undefined,
      sort: sort || undefined,
    }
  );

  // Sản phẩm giá tối đa 300.000 đ
  const cheapProducts = filterProducts(products, {
    maxPrice: 300000,
    sort: "asc",
  });

  // Sản phẩm điện tử
  const electronics = filterProducts(products, {
    category: "Điện tử",
  });

  // Sản phẩm sắp hết hàng
  const lowStockProducts = products.filter(
    (p) => p.stock >= 1 && p.stock <= 5
  );

  // Kiểm tra có đang sử dụng bộ lọc không
  const isFiltering =
    keyword.trim() !== "" ||
    category !== "" ||
    sort !== "" ||
    inStockOnly;


  // ==========================================
  // 6. HIỂN THỊ GIAO DIỆN
  // ==========================================

  return (
    <>

      {/* Giữ Banner của Lab 1 */}
      <Banner />

      {/* Giữ danh mục sản phẩm */}
      <CategoryList />

      <div id="products" className="product-sections">

        {/* Thanh tìm kiếm Lab 3 */}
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
        />

        {/* Giữ các nhóm sản phẩm Lab 2 */}
        {!isFiltering && (
          <>
            <ProductList
              title="Giá dưới 300.000 đ"
              items={cheapProducts}
            />

            <ProductList
              title="Đồ điện tử"
              items={electronics}
            />

            <ProductList
              title="Sản phẩm sắp hết hàng"
              items={lowStockProducts}
            />
          </>
        )}

      </div>
    </>
  );
}