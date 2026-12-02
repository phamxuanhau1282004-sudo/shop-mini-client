
import type { Product } from "../data/products";

// Khai báo kiểu sắp xếp sản phẩm
export type SortOrder = "asc" | "desc";

// Khai báo các điều kiện lọc sản phẩm
export type ProductFilter = {
  keyword?: string;
  category?: string;
  maxPrice?: number;
  sort?: SortOrder;
};


// ==========================================
// 1. CHUẨN HÓA TIẾNG VIỆT KHÔNG DẤU
// ==========================================

export const normalizeText = (text: string): string => {
  return text
    .toLowerCase()                  // Chuyển thành chữ thường
    .normalize("NFD")               // Tách chữ cái và dấu
    .replace(/[\u0300-\u036f]/g, "") // Loại bỏ dấu tiếng Việt
    .replace(/đ/g, "d")              // Chuyển chữ đ thành d
    .trim();                        // Xóa khoảng trắng hai đầu
};


// ==========================================
// 2. LẤY DANH SÁCH DANH MỤC
// ==========================================

export function getCategories(
  products: Product[]
): string[] {

  // Sử dụng Set để loại bỏ danh mục trùng lặp
  return [...new Set(products.map((p) => p.category))];
}


// ==========================================
// 3. TÌM KIẾM SẢN PHẨM THEO TÊN
// ==========================================

export const searchProducts = (
  items: Product[],
  keyword: string
): Product[] => {

  // Chuẩn hóa từ khóa người dùng nhập
  const key = normalizeText(keyword);

  // So sánh tên sản phẩm và từ khóa không dấu
  return items.filter((p) =>
    normalizeText(p.name).includes(key)
  );
};


// ==========================================
// 4. TÌM KIẾM, LỌC VÀ SẮP XẾP SẢN PHẨM
// ==========================================

export function filterProducts(
  products: Product[],
  filter: ProductFilter = {}
): Product[] {

  // Lấy các điều kiện lọc
  const {
    keyword = "",
    category,
    maxPrice,
    sort
  } = filter;

  // Sử dụng hàm tìm kiếm có dấu và không dấu
  const searchedProducts = searchProducts(products, keyword);

  // Tiếp tục lọc theo danh mục và giá
  const result = searchedProducts.filter((p) => {

    // Kiểm tra danh mục sản phẩm
    const matchCategory =
      !category || p.category === category;

    // Kiểm tra giá tối đa
    const matchPrice =
      maxPrice === undefined || p.price <= maxPrice;

    // Sản phẩm phải đáp ứng cả hai điều kiện
    return matchCategory && matchPrice;
  });

  // Sắp xếp giá tăng dần
  if (sort === "asc") {
    return [...result].sort((a, b) => a.price - b.price);
  }

  // Sắp xếp giá giảm dần
  if (sort === "desc") {
    return [...result].sort((a, b) => b.price - a.price);
  }

  // Trả về danh sách nếu không yêu cầu sắp xếp
  return result;
}


// ==========================================
// 5. TÌM KIẾM THEO KHOẢNG GIÁ
// ==========================================

export function searchByPriceRange(
  products: Product[],
  min: number,
  max: number
): Product[] {

  // Lấy sản phẩm có giá nằm trong khoảng min - max
  return products.filter(
    (p) => p.price >= min && p.price <= max
  );
}


// ==========================================
// 6. ĐẾM SẢN PHẨM THEO DANH MỤC
// ==========================================

export function groupByCategory(
  products: Product[]
): Record<string, number> {

  return products.reduce<Record<string, number>>(
    (acc, product) => {

      // Lấy danh mục của sản phẩm
      const category = product.category;

      // Tăng số lượng sản phẩm trong danh mục
      acc[category] = (acc[category] ?? 0) + 1;

      return acc;
    },
    {}
  );
}
