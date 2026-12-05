import type { Metadata } from 'next';
import { Be_Vietnam_Pro } from 'next/font/google';
import './globals.css';

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-be-vietnam-pro',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Nem Chua 36 — Hương Vị Xứ Thanh',
  description: 'Hệ thống bán lẻ trực tuyến và quản trị cửa hàng Nem Chua 36 - Đặc sản Thanh Hóa',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className={beVietnamPro.variable}>
      <body className="antialiased min-h-screen">{children}</body>
    </html>
  );
}
