// Import Hook quản lý state và gọi API
import { useEffect, useState } from "react";

// Import Hook quản lý tham số URL
import {
  useSearchParams,
  useParams,
  useNavigate,
} from "react-router";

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

// ==========================================
// 1. CẤU HÌNH TRANG CHỦ
// ==========================================

// Mỗi trang hiển thị 8 sản phẩm
const PAGE_SIZE = 8;

// Danh sách kiểu sắp xếp được hỗ trợ
const ALLOWED_SORTS: ProductSort[] = [

  "newest",

  "oldest",

  "name_asc",

  "name_desc",

  "price_asc",

  "price_desc",

];

// Kiểu dữ liệu kết quả tải sản phẩm
type ProductResult = {

  key: string;

  data?: ProductPage;

  error?: string;

};

// ==========================================
// 2. COMPONENT TRANG CHỦ
// ==========================================

export default function HomePage() {

  // Lấy tham số tìm kiếm trên URL
  const [searchParams, setSearchParams] =
    useSearchParams();

  // Hỗ trợ đường dẫn danh mục Lab 4
  const { name } = useParams();

  // Hook điều hướng
  const navigate = useNavigate();

  // State kết quả sản phẩm
  const [result, setResult] =
    useState<ProductResult | null>(null);

  // State danh mục
  const [categories, setCategories] =
    useState<Category[]>([]);

  // State lỗi tải danh mục
  const [categoryError, setCategoryError] =
    useState("");

  // State kiểm tra đã tải danh mục
  const [categoriesReady, setCategoriesReady] =
    useState(false);

  // State kích hoạt tải lại dữ liệu
  const [refreshVersion, setRefreshVersion] =
    useState(0);

  // ==========================================
  // 3. LẤY BỘ LỌC TỪ URL
  // ==========================================

  // Từ khóa tìm kiếm
  const keyword =
    searchParams.get("keyword") || "";

  // Tìm danh mục tương ứng đường dẫn cũ
  const routeCategory = categories.find(

    (category) => category.name === name

  );

  // Lấy ID danh mục
  const categoryId = name

    ? String(routeCategory?.id ?? "")

    : searchParams.get("categoryId") || "";

  // Lấy kiểu sắp xếp từ URL
  const rawSort = searchParams.get("sort");

  // Kiểm tra kiểu sắp xếp hợp lệ
  const sort: ProductSort =

    rawSort &&
    ALLOWED_SORTS.includes(rawSort as ProductSort)

      ? rawSort as ProductSort

      : "newest";

  // Lấy số trang
  const rawPage = Number(
    searchParams.get("page") || 1
  );

  // Kiểm tra số trang hợp lệ
  const page =

    Number.isSafeInteger(rawPage) && rawPage > 0

      ? rawPage

      : 1;

  // Tạo khóa nhận diện truy vấn hiện tại
  const queryKey = JSON.stringify([

    keyword,

    categoryId,

    sort,

    page,

    name,

    refreshVersion,

  ]);

  // ==========================================
  // 4. TẢI DANH MỤC
  // ==========================================

  useEffect(() => {

    // Kiểm soát kết quả bất đồng bộ
    let active = true;

    // Gọi API lấy danh mục
    getCategories()

      .then((data) => {

        if (active) {

          setCategories(data);

          setCategoryError("");

        }

      })

      .catch((err) => {

        if (active) {

          setCategoryError(
            getErrorMessage(err)
          );

        }

      })

      .finally(() => {

        if (active) {

          setCategoriesReady(true);

        }

      });

    // Cleanup
    return () => {

      active = false;

    };

  }, [refreshVersion]);

  // ==========================================
  // 5. TẢI SẢN PHẨM CÓ DEBOUNCE
  // ==========================================

  useEffect(() => {

    // Chờ danh mục khi truy cập URL cũ
    if (
      name &&
      (!categoriesReady || !categoryId)
    ) {

      return;

    }

    // Ngăn kết quả API cũ ghi đè
    let active = true;

    // Debounce 400ms
    const timer = setTimeout(() => {

      // Gọi API lấy sản phẩm
      getProducts({

        keyword:
          keyword.trim() || undefined,

        categoryId:

          categoryId

            ? Number(categoryId)

            : undefined,

        sort,

        page,

        limit: PAGE_SIZE,

      })

        .then((data) => {

          if (active) {

            setResult({

              key: queryKey,

              data,

            });

          }

        })

        .catch((err) => {

          if (active) {

            setResult({

              key: queryKey,

              error: getErrorMessage(err),

            });

          }

        });

    }, 400);

    // Hủy lần gọi cũ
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
  // 6. THAY ĐỔI BỘ LỌC
  // ==========================================

  const changeFilter = (

    key: string,

    value: string

  ) => {

    // Sao chép tham số URL hiện tại
    const next =
      new URLSearchParams(searchParams);

    // Giữ danh mục đang truy cập từ URL cũ
    if (name && categoryId) {

      next.set("categoryId", categoryId);

    }

    // Cập nhật bộ lọc
    if (value) {

      next.set(key, value);

    } else {

      next.delete(key);

    }

    // Sau khi đổi bộ lọc, quay lại trang 1
    next.set("page", "1");

    // Xử lý đường dẫn danh mục cũ
    if (name) {

      navigate(`/?${next.toString()}`);

      return;

    }

    // Cập nhật URL
    setSearchParams(next, {

      replace: key === "keyword",

    });

  };

  // ==========================================
  // 7. LÀM MỚI DANH SÁCH SẢN PHẨM
  // ==========================================

  const handleRefresh = () => {

    // Xóa thông báo lỗi danh mục cũ
    setCategoryError("");

    // Yêu cầu tải lại danh mục
    setCategoriesReady(false);

    // Kích hoạt gọi lại API
    // Kể cả khi bộ lọc đang ở mặc định
    setRefreshVersion(
      (previous) => previous + 1
    );

    // Nếu đang ở đường dẫn danh mục cũ
    if (name) {

      navigate("/", {

        replace: true,

      });

      return;

    }

    // Xóa toàn bộ tham số bộ lọc
    // Từ khóa: rỗng
    // Danh mục: tất cả
    // Sắp xếp: mới nhất
    // Trang: 1

    setSearchParams(

      new URLSearchParams(),

      {

        replace: true,

      }

    );

  };

  // ==========================================
  // 8. CHUYỂN TRANG
  // ==========================================

  const changePage = (newPage: number) => {

    // Sao chép tham số URL
    const next =
      new URLSearchParams(searchParams);

    // Cập nhật số trang
    next.set(
      "page",
      String(newPage)
    );

    // Cập nhật URL trình duyệt
    setSearchParams(next);

  };

  // ==========================================
  // 9. KIỂM TRA TRẠNG THÁI DỮ LIỆU
  // ==========================================

  // Kiểm tra kết quả đúng bộ lọc hiện tại
  const current =

    result?.key === queryKey

      ? result

      : null;

  // Kiểm tra danh mục không tồn tại
  const invalidCategory = Boolean(

    name &&
    categoriesReady &&
    !categoryId

  );

  // Kiểm tra đang tải dữ liệu
  const loading =

    !invalidCategory &&

    current === null;

  // Lấy dữ liệu sản phẩm
  const data = current?.data;

  // Lấy thông báo lỗi
  const error = current?.error;

  // ==========================================
  // 10. HIỂN THỊ GIAO DIỆN
  // ==========================================

  return (

    <>

      {/* Banner trang chủ */}
      <Banner />

      {/* Danh mục sản phẩm */}
      <CategoryList
        categories={categories}
      />

      {/* Lỗi tải danh mục */}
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

        loading={loading}

        onKeywordChange={(value) => {

          changeFilter(
            "keyword",
            value
          );

        }}

        onCategoryChange={(value) => {

          changeFilter(
            "categoryId",
            value
          );

        }}

        onSortChange={(value) => {

          changeFilter(
            "sort",
            value
          );

        }}

        onRefresh={handleRefresh}

      />

      {/* Danh mục không tồn tại */}
      {invalidCategory ? (

        <p className="container status">

          {categoryError ||
            "Không tìm thấy danh mục."}

        </p>

      ) : loading ? (

        /* Trạng thái đang tải */
        <p className="container status">

          Đang tải sản phẩm...

        </p>

      ) : error ? (

        /* Hiển thị lỗi API */
        <p className="container status error">

          {error}

        </p>

      ) : data ? (

        <>

          {/* Tổng số sản phẩm */}
          <p className="container product-result">

            Tìm thấy {data.total} sản phẩm

          </p>

          {/* Kiểm tra danh sách rỗng */}
          {!Array.isArray(data.items) ||
          data.items.length === 0 ? (

            <p className="container status">

              Không tìm thấy sản phẩm.

            </p>

          ) : (

            /* Danh sách sản phẩm */
            <ProductList

              title="Sản phẩm"

              items={data.items}

            />

          )}

          {/* Phân trang */}
          <Pagination

            page={data.page}

            totalPages={data.totalPages}

            onChange={changePage}

          />

          {/* Cho phép về trang 1 nếu trang quá lớn */}
          {Array.isArray(data.items) &&
            data.items.length === 0 &&
            page > 1 && (

              <div className="container status">

                <button

                  type="button"

                  onClick={() => changePage(1)}

                >

                  Về trang 1

                </button>

              </div>

            )}

        </>

      ) : null}

    </>

  );

}