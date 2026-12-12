/**
 * Nhận một ảnh khách gửi kèm đánh giá (form "Ảnh thực tế", Figma 657:7403).
 * Chỉ khách đã đăng nhập; chỉ JPG/PNG/WebP, tối đa 5MB. Trả về đường dẫn ảnh để gắn vào đánh giá khi gửi.
 */

import { NextResponse } from 'next/server';
import { getCurrentCustomer } from '@/actions/user/session';
import { detectImageKind, saveReviewPhoto } from '@/actions/user/review-photo-store';
import { REVIEW_PHOTO_MAX_BYTES } from '@/components/user/review-rules';

function fail(message: string, status: number) {
  return NextResponse.json({ ok: false, message }, { status });
}

export async function POST(request: Request) {
  // Chỉ nhận yêu cầu gửi từ chính trang web này.
  const origin = request.headers.get('origin');
  if (origin && origin !== new URL(request.url).origin) return fail('Yêu cầu không hợp lệ.', 403);

  const customer = await getCurrentCustomer();
  if (!customer) return fail('Vui lòng đăng nhập để tải ảnh lên.', 401);

  const lengthHeader = Number(request.headers.get('content-length') ?? 0);
  if (lengthHeader > REVIEW_PHOTO_MAX_BYTES + 64 * 1024) return fail('Mỗi ảnh tối đa 5MB.', 413);

  let file: FormDataEntryValue | null = null;
  try {
    file = (await request.formData()).get('photo');
  } catch {
    return fail('Không đọc được ảnh gửi lên.', 400);
  }
  if (!(file instanceof File) || file.size === 0) return fail('Vui lòng chọn một ảnh.', 400);
  if (file.size > REVIEW_PHOTO_MAX_BYTES) return fail('Mỗi ảnh tối đa 5MB.', 413);

  const bytes = new Uint8Array(await file.arrayBuffer());
  const kind = detectImageKind(bytes);
  if (!kind) return fail('Chỉ nhận ảnh JPG, PNG hoặc WebP.', 415);

  const url = await saveReviewPhoto(customer.id, bytes, kind);
  return NextResponse.json({ ok: true, url });
}
