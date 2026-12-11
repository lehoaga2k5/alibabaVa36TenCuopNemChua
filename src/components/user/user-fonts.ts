import { Be_Vietnam_Pro } from 'next/font/google';

/**
 * Figma dùng "Be Vietnam Pro Bold Italic" cho một số tiêu đề (Footer, trang Sản phẩm).
 * Layout gốc chỉ tải kiểu chữ thường, nên phần USER tải thêm đúng kiểu nghiêng 700
 * để chữ nghiêng hiển thị chuẩn thay vì nghiêng giả lập của trình duyệt.
 */
export const beVietnamBoldItalic = Be_Vietnam_Pro({
  subsets: ['latin', 'vietnamese'],
  weight: '700',
  style: 'italic',
  display: 'swap',
});
