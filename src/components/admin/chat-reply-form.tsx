'use client';

import { useActionState, useRef } from 'react';
import { replyChatAction, type EngagementActionResult } from '@/actions/admin/engagement';
import { Send } from 'lucide-react';

export function ChatReplyForm({
  sessionId,
  userId,
  relatedOrderCode,
}: {
  sessionId: string;
  userId: number | null;
  relatedOrderCode: string | null;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, submit, pending] = useActionState<EngagementActionResult | null, FormData>(
    async (prev, formData) => {
      const res = await replyChatAction(prev, formData);
      if (res.ok) formRef.current?.reset();
      return res;
    },
    null
  );

  return (
    <form ref={formRef} action={submit} className="space-y-2 pt-3 border-t border-line">
      <input type="hidden" name="sessionId" value={sessionId} />
      {userId !== null && <input type="hidden" name="userId" value={userId} />}
      {relatedOrderCode && <input type="hidden" name="relatedOrderCode" value={relatedOrderCode} />}

      <div className="flex gap-2">
        <input
          type="text"
          name="content"
          required
          placeholder="Nhập tin nhắn trả lời khách hàng..."
          className="flex-1 rounded-xl border border-line px-3.5 py-2 text-sm focus:outline-none focus:border-primary"
        />
        <button
          type="submit"
          disabled={pending}
          className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-50"
        >
          <Send className="w-4 h-4" />
          <span>{pending ? 'Đang gửi…' : 'Gửi'}</span>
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
