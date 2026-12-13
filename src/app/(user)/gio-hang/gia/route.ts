/**
 * Giá, tồn kho và phí giao hàng mới nhất cho giỏ hàng nổi (gọi bằng fetch từ cart-provider).
 *
 * Trước đây giỏ hàng gọi server action. Server action phải xếp hàng sau lượt chuyển trang đang chờ,
 * nên khi trang tải chậm (hay máy chủ vừa khởi động lại) giỏ hàng đứng ở "Đang tải giỏ hàng..." rất lâu.
 * Gọi fetch thì không phải chờ, và trình duyệt tự hủy được khi quá thời gian.
 */

import { NextResponse } from 'next/server';
import { getCartSnapshotAction } from '@/actions/user/cart';

export async function POST(request: Request) {
  let lines: unknown = [];
  try {
    lines = await request.json();
  } catch {
    return NextResponse.json({ message: 'Dữ liệu giỏ hàng không hợp lệ.' }, { status: 400 });
  }
  const snapshot = await getCartSnapshotAction(lines);
  return NextResponse.json(snapshot, { headers: { 'Cache-Control': 'no-store' } });
}
