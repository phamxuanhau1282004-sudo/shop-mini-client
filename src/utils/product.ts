import type { Product } from "../data/products";

export type SortOrder = "asc" | "desc";

export type ProductFilter = {
  keyword?: string;
  category?: string;
  maxPrice?: number;
  sort?: SortOrder;
};

export function getCategories(products: Product[]): string[] {
  return [...new Set(products.map((p) => p.category))];
}

export function filterProducts(
  products: Product[],
  filter: ProductFilter = {}
): Product[] {
  const {
    keyword = "",
    category,
    maxPrice,
    sort
  } = filter;

  const kw = keyword.trim().toLowerCase();

  const result = products.filter((p) => {
    const matchKeyword = p.name.toLowerCase().includes(kw);

    const matchCategory =
      !category || p.category === category;

    const matchPrice =
      maxPrice === undefined || p.price <= maxPrice;

    return matchKeyword && matchCategory && matchPrice;
  });

  if (sort === "asc") {
    return [...result].sort((a, b) => a.price - b.price);
  }

  if (sort === "desc") {
    return [...result].sort((a, b) => b.price - a.price);
  }

  return result;
}
export function searchByPriceRange(
    products: Product[],
    min: number,
    max: number
  ): Product[] {
    return products.filter(
      (p) => p.price >= min && p.price <= max
    );
}
export function groupByCategory(
    products: Product[]
  ): Record<string, number> {
    return products.reduce<Record<string, number>>(
      (acc, product) => {
  
        const category = product.category;
  
        acc[category] = (acc[category] ?? 0) + 1;
  
        return acc;
      },
      {}
    );
}
// Tìm kiếm sản phẩm theo tên có dấu hoặc không dấu
export const searchProducts = (
  items: Product[],
  keyword: string
): Product[] => {

  // Chuẩn hóa từ khóa người dùng nhập
  const key = normalizeText(keyword);

  // Lọc sản phẩm theo tên đã chuẩn hóa
  return items.filter((p) =>
    normalizeText(p.name).includes(key)
  );
};
// Chuẩn hóa chuỗi tiếng Việt để tìm kiếm không dấu
export const normalizeText = (text: string): string => {
  return text
    .toLowerCase()                 // Chuyển thành chữ thường
    .normalize("NFD")              // Tách chữ cái và dấu
    .replace(/[\u0300-\u036f]/g, "") // Loại bỏ dấu tiếng Việt
    .replace(/đ/g, "d")            // Chuyển đ thành d
    .trim();                       // Xóa khoảng trắng hai đầu
};