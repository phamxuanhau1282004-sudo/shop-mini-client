// Import CKEditor React
import { CKEditor } from "@ckeditor/ckeditor5-react";

// Import các chức năng của CKEditor
import {
  ClassicEditor,
  Essentials,
  Paragraph,
  Heading,
  Bold,
  Italic,
  Underline,
  List,
  Link,
  BlockQuote,
} from "ckeditor5";

// Import CSS CKEditor
import "ckeditor5/ckeditor5.css";

// Kiểu dữ liệu truyền vào Editor
type Props = {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
};

// Component soạn thảo văn bản
export default function RichTextEditor({
  value,
  onChange,
  disabled = false,
}: Props) {

  // Lấy license key từ file .env
  const licenseKey =
    import.meta.env.VITE_CKEDITOR_LICENSE_KEY;

  // Kiểm tra cấu hình
  if (!licenseKey) {
    return (
      <textarea
        rows={8}
        value={value}
        disabled={disabled}
        placeholder="Nhập mô tả sản phẩm"
        onChange={(e) =>
          onChange(e.target.value)
        }
      />
    );
  }

  return (
    <div className="pxh-rich-editor">

      <CKEditor

        // Kiểu trình soạn thảo
        editor={ClassicEditor}

        // Nội dung hiện tại
        data={value}

        // Vô hiệu hóa khi chỉ xem
        disabled={disabled}

        // Cấu hình Editor
        config={{

          licenseKey,

          // Danh sách plugin
          plugins: [
            Essentials,
            Paragraph,
            Heading,
            Bold,
            Italic,
            Underline,
            List,
            Link,
            BlockQuote,
          ],

          // Thanh công cụ
          toolbar: [
            "heading",
            "|",
            "bold",
            "italic",
            "underline",
            "|",
            "bulletedList",
            "numberedList",
            "|",
            "link",
            "blockQuote",
            "|",
            "undo",
            "redo",
          ],

          placeholder: "Nhập mô tả sản phẩm...",
        }}

        // Cập nhật nội dung khi nhập
        onChange={(_, editor) => {

          onChange(editor.getData());

        }}

      />

    </div>
  );
}