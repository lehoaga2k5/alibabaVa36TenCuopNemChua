'use client';

/**
 * Nút "Mua lại" và "Hủy đơn" dùng ở Đơn hàng của tôi và Chi tiết đơn hàng.
 * - Mua lại: thêm lại các món của đơn vào giỏ; giá và tồn kho được giỏ hàng kiểm tra lại từ server.
 * - Hủy đơn: hỏi lý do rồi gọi cancelOrderAction (server tự kiểm tra quyền và trạng thái "Chờ xác nhận").
 *   Figma chưa có popup hủy đơn nên popup dùng cùng kiểu với popup "Đặt hàng thành công".
 */

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cancelOrderAction } from '@/actions/user/orders';
import { useCart } from './cart-provider';
import { CANCEL_REASONS } from './order-status';

export interface ReorderItem {
  kind: 'product' | 'combo' | null;
  refId: number | null;
  quantity: number;
}

export function ReorderButton({
  items,
  className,
  children,
}: {
  items: ReorderItem[];
  className: string;
  children: ReactNode;
}) {
  const { addItem } = useCart();
  const available = items.filter(
    (item): item is ReorderItem & { kind: 'product' | 'combo'; refId: number } =>
      item.kind !== null && item.refId !== null
  );

  return (
    <button
      type="button"
      disabled={available.length === 0}
      onClick={() =>
        available.forEach((item, index) =>
          addItem(item.kind, item.refId, item.quantity, { openDrawer: index === available.length - 1 })
        )
      }
      className={className}
    >
      {children}
    </button>
  );
}

export function CancelOrderButton({
  code,
  className,
  children,
}: {
  code: string;
  className: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={className}>
        {children}
      </button>
      {open && <CancelOrderDialog code={code} onClose={() => setOpen(false)} />}
    </>
  );
}

function CancelOrderDialog({ code, onClose }: { code: string; onClose: () => void }) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [reason, setReason] = useState('');
  const [otherReason, setOtherReason] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  async function confirm() {
    const finalReason = reason === 'Lý do khác' ? otherReason.trim() : reason;
    if (!finalReason) {
      setError(reason === 'Lý do khác' ? 'Vui lòng nhập lý do hủy đơn.' : 'Vui lòng chọn lý do hủy đơn.');
      return;
    }
    setPending(true);
    setError('');
    try {
      const result = await cancelOrderAction(code, finalReason);
      if (result.ok) {
        dialogRef.current?.close();
        router.refresh();
      } else {
        setError(result.message);
      }
    } catch {
      setError('Không gửi được yêu cầu. Vui lòng kiểm tra kết nối mạng rồi thử lại.');
    } finally {
      setPending(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="cancel-order-title"
      className="m-auto w-[calc(100%-32px)] max-w-[560px] rounded-3xl bg-transparent p-0 backdrop:bg-black/45"
    >
      <div className="relative flex max-h-[calc(100dvh-32px)] flex-col gap-5 overflow-y-auto rounded-3xl bg-[#FDF8F4] px-6 py-8 sm:px-8">
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Đóng"
          className="absolute top-5 right-5 grid size-[26px] place-items-center rounded-full hover:bg-black/5"
        >
          <img src="/images/user/icon-close-26.svg" alt="" className="size-[25.8px]" />
        </button>
        <div className="pr-8">
          <h2 id="cancel-order-title" className="text-2xl leading-8 font-bold text-[#203D28]">
            Hủy đơn hàng #{code}?
          </h2>
          <p className="mt-2 text-base leading-6 text-[#30332A]">
            Đơn hàng đang chờ cửa hàng xác nhận nên bạn có thể hủy. Vui lòng cho chúng tôi biết lý do.
          </p>
        </div>
        <fieldset className="flex flex-col gap-2">
          <legend className="sr-only">Lý do hủy đơn</legend>
          {CANCEL_REASONS.map((item) => (
            <label
              key={item}
              className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-[15px] leading-5 text-ink ${
                reason === item ? 'border-[#388248] bg-[#F7F9E9]' : 'border-line bg-white hover:border-[#9DB89F]'
              }`}
            >
              <input
                type="radio"
                name="cancel-reason"
                value={item}
                checked={reason === item}
                onChange={() => {
                  setReason(item);
                  setError('');
                }}
                className="size-4 accent-primary"
              />
              {item}
            </label>
          ))}
        </fieldset>
        {reason === 'Lý do khác' && (
          <div className="flex flex-col gap-1.5">
            <label htmlFor="cancel-other" className="text-xs leading-4 font-semibold text-ink">
              Lý do của bạn <span className="text-[#FF0505]">*</span>
            </label>
            <textarea
              id="cancel-other"
              value={otherReason}
              onChange={(event) => {
                setOtherReason(event.target.value);
                setError('');
              }}
              maxLength={200}
              rows={2}
              className="rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink outline-none focus:border-primary-focus focus:ring-2 focus:ring-primary-focus/20"
            />
          </div>
        )}
        {error && (
          <p role="alert" className="rounded-lg bg-[#FDE3DC] px-3 py-2 text-sm leading-5 text-[#D44300]">
            {error}
          </p>
        )}
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="h-12 rounded-full border-[2px] border-[#67856C] px-6 text-base font-bold text-[#24592A] hover:bg-[#24592A]/5"
          >
            Giữ đơn hàng
          </button>
          <button
            type="button"
            onClick={confirm}
            disabled={pending}
            className="h-12 rounded-full bg-danger-dark px-6 text-base font-bold text-white hover:bg-[#8A0201] disabled:opacity-60"
          >
            {pending ? 'Đang hủy...' : 'Xác nhận hủy đơn'}
          </button>
        </div>
      </div>
    </dialog>
  );
}
