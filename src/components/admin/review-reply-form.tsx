'use client';

import { useActionState } from 'react';
import { replyReviewAction, type EngagementActionResult } from '@/actions/admin/engagement';
import { Send } from 'lucide-react';

export function ReviewReplyForm({
  reviewId,
  initialReply,
  initialFeatured,
}: {
  reviewId: number;
  initialReply: string | null;
  initialFeatured: boolean;
}) {
  const [state, submit, pending] = useActionState<EngagementActionResult | null, FormData>(
    replyReviewAction,
    null
  );

  return (
    <form action={submit} className="space-y-2.5 pt-2 border-t border-line">
      <input type="hidden" name="reviewId" value={reviewId} />
      <textarea
        name="adminReply"
        rows={2}
        required
        defaultValue={initialReply ?? ''}
        placeholder="Nhập nội dung phản hồi khách hàng..."
        className="w-full rounded-xl border border-line px-3 py-2 text-sm focus:outline-none focus:border-primary"
      />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="inline-flex items-center gap-2 text-xs font-medium text-ink-secondary cursor-pointer">
          <input
            type="checkbox"
            name="isFeaturedHome"
            defaultChecked={initialFeatured}
            className="w-4 h-4 accent-primary"
          />
          <span>Hiển thị ở Trang chủ</span>
        </label>

        <button
          type="submit"
          disabled={pending}
          className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-hover disabled:opacity-50"
        >
          <Send className="w-3.5 h-3.5" />
          <span>{pending ? 'Đang gửi…' : initialReply ? 'Cập nhật phản hồi' : 'Gửi phản hồi'}</span>
        </button>
      </div>
      {state && (
        <p
          role="status"
          className={`text-xs font-medium ${state.ok ? 'text-success' : 'text-danger-dark'}`}
        >
          {state.message}
        </p>
      )}
    </form>
  );
}
