// Import Hook quản lý state và gọi API
import { useEffect, useState } from "react";

// Import Hook quản lý tham số URL
import { useSearchParams, useParams, useNavigate } from "react-router";

// Import các component giao diện
import Banner from "../components/Banner";
import CategoryList from "../components/CategoryList";
import SearchBar from "../components/SearchBar";
import ProductList from "../components/ProductList";
import Pagination from "../components/Pagination";

// Import các kiểu dữ liệu API
import type {
  Category,
  ProductPage,
  ProductSort,
} from "../types/api";

// Import các hàm gọi API
import {
  getCategories,
  getProducts,
} from "../services/productService";

// Import hàm xử lý lỗi
import { getErrorMessage } from "../services/api";

// Quy định mỗi trang hiển thị 8 sản phẩm
const PAGE_SIZE = 8;

// Kiểu dữ liệu kết quả tải sản phẩm
type ProductResult = {
  key: string;
  data?: ProductPage;
  error?: string;
};

// Component trang chủ
export default function HomePage() {

  // Lấy tham số tìm kiếm trên URL
  const [searchParams, setSearchParams] =
    useSearchParams();

  // Hỗ trợ đường dẫn danh mục của Lab 4
  const { name } = useParams();

  // Hook chuyển trang
  const navigate = useNavigate();

  // State lưu kết quả sản phẩm
  const [result, setResult] =
    useState<ProductResult | null>(null);

  // State lưu danh mục
  const [categories, setCategories] =
    useState<Category[]>([]);

  // State lưu lỗi tải danh mục
  const [categoryError, setCategoryError] =
    useState("");

  // State xác định đã tải danh mục hay chưa
  const [categoriesReady, setCategoriesReady] =
    useState(false);

  // Lấy từ khóa trên URL
  const keyword = searchParams.get("keyword") || "";

  // Tìm danh mục tương ứng với đường dẫn Lab 4
  const routeCategory = categories.find(
    (category) => category.name === name
  );

  // Lấy ID danh mục
  const categoryId = name
    ? String(routeCategory?.id ?? "")
    : searchParams.get("categoryId") || "";

  // Lấy kiểu sắp xếp trên URL
  const rawSort = searchParams.get("sort");

  // Kiểm tra giá trị sắp xếp hợp lệ
  const sort: ProductSort =
    rawSort === "price_asc" ||
    rawSort === "price_desc"
      ? rawSort
      : "newest";

  // Lấy số trang trên URL
  const rawPage = Number(searchParams.get("page") || 1);

  // Đảm bảo số trang hợp lệ
  const page =
    Number.isSafeInteger(rawPage) && rawPage > 0
      ? rawPage
      : 1;

  // Tạo khóa nhận diện điều kiện truy vấn hiện tại
  const queryKey = JSON.stringify([
    keyword,
    categoryId,
    sort,
    page,
    name,
  ]);

  // ==========================================
  // 1. TẢI DANH MỤC
  // ==========================================

  useEffect(() => {

    // Kiểm soát kết quả bất đồng bộ
    let active = true;

    // Gọi API lấy danh mục
    getCategories()

      // Lưu danh mục nhận được
      .then((data) => {
        if (active) {
          setCategories(data);
          setCategoryError("");
        }
      })

      // Xử lý lỗi tải danh mục
      .catch((err) => {
        if (active) {
          setCategoryError(getErrorMessage(err));
        }
      })

      // Đánh dấu đã kết thúc quá trình tải
      .finally(() => {
        if (active) {
          setCategoriesReady(true);
        }
      });

    // Cleanup khi component bị hủy
    return () => {
      active = false;
    };

  }, []);

  // ==========================================
  // 2. TẢI SẢN PHẨM CÓ DEBOUNCE
  // ==========================================

  useEffect(() => {

    // Chờ danh mục nếu truy cập URL danh mục cũ
    if (name && (!categoriesReady || !categoryId)) {
      return;
    }

    // Ngăn kết quả API cũ ghi đè kết quả mới
    let active = true;

    // Chờ 400ms sau khi người dùng thay đổi bộ lọc
    const timer = setTimeout(() => {

      // Gọi API lấy sản phẩm
      getProducts({

        // Gửi từ khóa
        keyword: keyword.trim() || undefined,

        // Gửi ID danh mục
        categoryId: categoryId
          ? Number(categoryId)
          : undefined,

        // Gửi kiểu sắp xếp
        sort,

        // Gửi trang hiện tại
        page,

        // Chỉ lấy 8 sản phẩm mỗi trang
        limit: PAGE_SIZE,

      })

        // Lưu kết quả API
        .then((data) => {
          if (active) {
            setResult({
              key: queryKey,
              data,
            });
          }
        })

        // Lưu thông báo lỗi
        .catch((err) => {
          if (active) {
            setResult({
              key: queryKey,
              error: getErrorMessage(err),
            });
          }
        });

    }, 400);

    // Hủy lần gọi cũ khi bộ lọc thay đổi
    return () => {
      active = false;
      clearTimeout(timer);
    };

  }, [
    keyword,
    categoryId,
    sort,
    page,
    queryKey,
    name,
    categoriesReady,
  ]);

  // ==========================================
  // 3. CẬP NHẬT BỘ LỌC TRÊN URL
  // ==========================================

  // Hàm thay đổi từ khóa, danh mục hoặc sắp xếp
  const changeFilter = (
    key: string,
    value: string
  ) => {

    // Sao chép tham số URL hiện tại
    const next = new URLSearchParams(searchParams);

    // Giữ danh mục đang truy cập từ URL Lab 4
    if (name && categoryId) {
      next.set("categoryId", categoryId);
    }

    // Cập nhật bộ lọc mới
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }

    // Khi thay đổi bộ lọc, quay lại trang 1
    next.set("page", "1");

    // Nếu đang ở đường dẫn danh mục cũ
    if (name) {
      navigate(`/?${next.toString()}`);
      return;
    }

    // Cập nhật URL
    setSearchParams(next, {
      replace: key === "keyword",
    });
  };

  // Hàm chuyển trang
  const changePage = (newPage: number) => {

    // Sao chép các tham số URL
    const next = new URLSearchParams(searchParams);

    // Cập nhật số trang
    next.set("page", String(newPage));

    // Cập nhật đường dẫn trình duyệt
    setSearchParams(next);
  };

  // Kiểm tra kết quả đúng với bộ lọc hiện tại
  const current =
    result?.key === queryKey ? result : null;

  // Kiểm tra trạng thái tải
  const loading = current === null;

  // Lấy dữ liệu phân trang
  const data = current?.data;

  // Lấy thông báo lỗi
  const error = current?.error;

  // ==========================================
  // 4. HIỂN THỊ GIAO DIỆN
  // ==========================================

  return (
    <>

      {/* Giữ Banner từ Lab 1 */}
      <Banner />

      {/* Hiển thị danh mục từ API */}
      <CategoryList categories={categories} />

      {/* Hiển thị lỗi danh mục */}
      {categoryError && (
        <p className="container status error">
          {categoryError}
        </p>
      )}

      {/* Thanh tìm kiếm và bộ lọc */}
      <SearchBar
        keyword={keyword}
        categoryId={categoryId}
        sort={sort}
        categories={categories}
        onKeywordChange={(value) =>
          changeFilter("keyword", value)
        }
        onCategoryChange={(value) =>
          changeFilter("categoryId", value)
        }
        onSortChange={(value) =>
          changeFilter("sort", value)
        }
      />

      {/* Kiểm tra danh mục không tồn tại */}
      {name && categoriesReady && !categoryId ? (

        <p className="container status">
          {categoryError || "Không tìm thấy danh mục."}
        </p>

      ) : loading ? (

        /* Hiển thị trạng thái đang tải */
        <p className="container status">
          Đang tải sản phẩm...
        </p>

      ) : error ? (

        /* Hiển thị thông báo lỗi từ API */
        <p className="container status error">
          {error}
        </p>

      ) : data ? (

        <>
          {/* Hiển thị tổng số sản phẩm */}
          <p className="container product-result">
            Tìm thấy {data.total} sản phẩm
          </p>

          {/* Kiểm tra danh sách sản phẩm rỗng */}
          {!Array.isArray(data.items) || data.items.length === 0 ? (

            <p className="container status">
              Không tìm thấy sản phẩm.
            </p>

          ) : (

            /* Hiển thị tối đa 8 sản phẩm */
            <ProductList
              title="Sản phẩm"
              items={data.items}
            />

          )}

          {/* Hiển thị thanh phân trang */}
          <Pagination
            page={data.page}
            totalPages={data.totalPages}
            onChange={changePage}
          />

          {/* Cho phép về trang đầu nếu URL chỉ đến trang quá lớn */}
          {Array.isArray(data.items) &&
            data.items.length === 0 &&
            page > 1 && (
            <div className="container status">
              <button onClick={() => changePage(1)}>
                Về trang 1
              </button>
            </div>
          )}
        </>

      ) : null}

    </>
  );
}