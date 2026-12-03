import { products } from "../src/data/products.ts";
import { mkdirSync, writeFileSync } from "node:fs";

// Tạo thư mục chứa dữ liệu JSON
mkdirSync("public/data", { recursive: true });

// Bổ sung mô tả mặc định nếu sản phẩm chưa có
const data = products.map((product) => ({
  ...product,

  description:
    product.description ||
    `${product.name} thuộc danh mục ${product.category}.`,
}));

// Chuyển dữ liệu TypeScript thành JSON
writeFileSync(
  "public/data/products.json",
  JSON.stringify(data, null, 2),
  "utf-8"
);

console.log("Đã xuất " + data.length + " sản phẩm.");