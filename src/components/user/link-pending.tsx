'use client';

/**
 * Đặt bên trong <Link>: hiện chữ "Đang mở..." ngay khi bấm, trong lúc trang mới đang tải.
 * Tránh cảm giác "bấm không ăn" khi trang mở chậm (ví dụ nút "Xem chi tiết đơn hàng").
 */

import { useLinkStatus } from 'next/link';
import type { ReactNode } from 'react';

export function LinkPendingLabel({ children, pendingText = 'Đang mở...' }: { children: ReactNode; pendingText?: string }) {
  const { pending } = useLinkStatus();
  return pending ? (
    <span className="flex items-center gap-2" aria-live="polite">
      <span aria-hidden className="size-5 animate-spin rounded-full border-2 border-current border-t-transparent" />
      {pendingText}
    </span>
  ) : (
    children
  );
}
