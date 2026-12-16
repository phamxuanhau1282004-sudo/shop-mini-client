// Kiểu dữ liệu danh mục quản trị
export type AdminCategory = {
    id: number;
    name: string;
    image: string | null;
    description: string | null;
    productCount: number;
    createdAt: string;
    updatedAt: string;
  };
  
  // Kiểu dữ liệu thêm và sửa danh mục
  export type CategoryInput = {
    name: string;
    image: string;
    description: string;
  };