/**
 * Phục vụ ảnh tải lên sau khi web đã build (ảnh sản phẩm ADMIN tải lên, ảnh khách gửi kèm đánh giá).
 *
 * Khi chạy `npm run start`, Next.js chỉ phục vụ những tệp có sẵn trong public/ lúc build;
 * ảnh thêm vào public/uploads/ sau đó sẽ đi vào route này. Tệp có sẵn lúc build vẫn do Next.js phục vụ trực tiếp.
 * Chỉ đọc ảnh (không đọc SVG hay tệp khác) và không cho ra khỏi thư mục public/uploads.
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { UPLOAD_ROOT } from '@/actions/user/review-photo-store';

const CONTENT_TYPES: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
};

export async function GET(_request: Request, { params }: { params: Promise<{ file: string[] }> }) {
  const segments = (await params).file;
  const unsafe = segments.some((part) => !part || part.startsWith('.') || /[\\/:]/.test(part));
  const type = CONTENT_TYPES[path.extname(segments.at(-1) ?? '').toLowerCase()];
  if (unsafe || !type) return new Response('Không tìm thấy', { status: 404 });

  const filePath = path.resolve(UPLOAD_ROOT, ...segments);
  if (!filePath.startsWith(UPLOAD_ROOT + path.sep)) return new Response('Không tìm thấy', { status: 404 });

  try {
    const data = await fs.readFile(filePath);
    return new Response(new Uint8Array(data), {
      headers: {
        'Content-Type': type,
        'Cache-Control': 'public, max-age=86400',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch {
    return new Response('Không tìm thấy', { status: 404 });
  }
}
