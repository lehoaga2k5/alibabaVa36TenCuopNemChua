/**
 * Lưu và đọc ảnh khách gửi kèm đánh giá (chạy trên server, không có 'use server').
 * Ảnh nằm trong public/uploads/danh-gia/. Tên tệp: <id khách>-<thời gian>-<ngẫu nhiên>.<đuôi>.
 */

import { randomBytes } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { REVIEW_PHOTO_DIR } from '@/components/user/review-rules';

export const UPLOAD_ROOT = path.join(process.cwd(), 'public', 'uploads');
const REVIEW_PHOTO_FOLDER = path.join(process.cwd(), 'public', ...REVIEW_PHOTO_DIR.split('/').filter(Boolean));

export type ImageKind = 'jpg' | 'png' | 'webp';

/** Nhận diện ảnh theo vài byte đầu tệp (không tin vào tên hay loại tệp trình duyệt gửi lên). */
export function detectImageKind(bytes: Uint8Array): ImageKind | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'jpg';
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 &&
    bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a
  ) {
    return 'png';
  }
  if (
    bytes.length >= 12 &&
    String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF' &&
    String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP'
  ) {
    return 'webp';
  }
  return null;
}

export async function saveReviewPhoto(customerId: number, bytes: Uint8Array, kind: ImageKind): Promise<string> {
  await fs.mkdir(REVIEW_PHOTO_FOLDER, { recursive: true });
  const name = `${customerId}-${Date.now().toString(36)}-${randomBytes(6).toString('hex')}.${kind}`;
  await fs.writeFile(path.join(REVIEW_PHOTO_FOLDER, name), bytes);
  return `${REVIEW_PHOTO_DIR}${name}`;
}

/** Ảnh (đường dẫn kiểu /uploads/danh-gia/...) còn nằm trên ổ đĩa không. */
export async function reviewPhotoExists(url: string): Promise<boolean> {
  const name = url.slice(REVIEW_PHOTO_DIR.length);
  if (!name || name.includes('/') || name.includes('\\')) return false;
  try {
    const stat = await fs.stat(path.join(REVIEW_PHOTO_FOLDER, name));
    return stat.isFile();
  } catch {
    return false;
  }
}
