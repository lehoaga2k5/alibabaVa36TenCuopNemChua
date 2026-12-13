'use client';

import { useActionState } from 'react';
import { updateCustomerTierAction, type EngagementActionResult } from '@/actions/admin/engagement';

export function CustomerTierForm({
  userId,
  currentTier,
}: {
  userId: number;
  currentTier: 'new' | 'loyal' | 'vip';
}) {
  const [state, submit, pending] = useActionState<EngagementActionResult | null, FormData>(
    updateCustomerTierAction,
    null
  );

  return (
    <form action={submit} className="space-y-2 pt-3 border-t border-line">
      <input type="hidden" name="userId" value={userId} />
      <label className="block text-xs font-semibold text-ink-secondary">
        Phân nhóm khách hàng
      </label>
      <div className="flex gap-2">
        <select
          name="tier"
          defaultValue={currentTier}
          className="flex-1 rounded-xl border border-line bg-white px-3 py-2 text-sm"
        >
          <option value="new">Khách mới</option>
          <option value="loyal">Khách thân thiết</option>
          <option value="vip">Khách VIP</option>
        </select>
        <button
          type="submit"
          disabled={pending}
          className="rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-hover disabled:opacity-50"
        >
          {pending ? 'Lưu…' : 'Cập nhật'}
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
