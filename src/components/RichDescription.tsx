// Import thư viện lọc HTML
import DOMPurify from "dompurify";

// Kiểu dữ liệu component
type Props = {
  content: string | null | undefined;
};

// Component hiển thị mô tả sản phẩm
export default function RichDescription({
  content,
}: Props) {

  // Không có mô tả
  if (!content?.trim()) {
    return <p>Chưa có mô tả sản phẩm.</p>;
  }

  // Lọc nội dung HTML trước khi hiển thị
  const cleanHtml = DOMPurify.sanitize(
    content,
    {
      ALLOWED_TAGS: [
        "p",
        "br",
        "h1",
        "h2",
        "h3",
        "h4",
        "strong",
        "b",
        "em",
        "i",
        "u",
        "ul",
        "ol",
        "li",
        "blockquote",
        "a",
      ],

      ALLOWED_ATTR: [
        "href",
        "title",
        "start",
      ],
    }
  );

  // Hiển thị nội dung đã được lọc
  return (
    <div
      className="pxh-rich-description"
      dangerouslySetInnerHTML={{
        __html: cleanHtml,
      }}
    />
  );
}