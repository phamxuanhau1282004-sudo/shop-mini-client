import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";

import type { Product } from "../data/products";

import { getProducts } from "../services/productService";
import { normalizeText } from "../utils/product";

import ProductList from "../components/ProductList";

export default function CategoryPage() {

  // Lấy tên danh mục từ URL
  const { name } = useParams();

  // State danh sách sản phẩm
  const [products, setProducts] = useState<Product[]>([]);

  // State đang tải
  const [loading, setLoading] = useState(true);

  // State lỗi
  const [error, setError] = useState("");


  // ==========================================
  // 1. GỌI API
  // ==========================================

  useEffect(() => {

    let active = true;

    getProducts()

      .then((data) => {
        if (active) setProducts(data);
      })

      .catch((err: Error) => {
        if (active) setError(err.message);
      })

      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };

  }, []);


  // ==========================================
  // 2. KIỂM TRA TRẠNG THÁI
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
  // 3. LỌC SẢN PHẨM THEO DANH MỤC
  // ==========================================

  const filtered = products.filter(
    (p) =>
      normalizeText(p.category) ===
      normalizeText(name ?? "")
  );

  // Lấy tên danh mục chính xác từ dữ liệu
  const categoryName =
    filtered[0]?.category || name || "Danh mục";


  // ==========================================
  // 4. HIỂN THỊ GIAO DIỆN
  // ==========================================
  // Hiển thị giao diện danh mục
    return (
        <div className="category-page">
    
        {/* Breadcrumb điều hướng */}
        <div className="container breadcrumb">
    
            <Link to="/">
            Trang chủ
            </Link>
    
            <span>›</span>
    
            <span>{categoryName}</span>
    
        </div>
    
        {/* Sử dụng lại giao diện ProductList */}
        <ProductList
            title={`Danh mục: ${categoryName}`}
            items={filtered}
        />
    
        </div>
    );
}