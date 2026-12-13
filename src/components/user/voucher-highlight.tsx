/**
 * Thẻ "Ưu đãi hôm nay" trong khối Combo của Trang chủ — Figma Frame 235:1384.
 * Nội dung lấy từ CMS (voucherHighlight / voucherText) để ADMIN chỉnh được.
 */

import { Noto_Serif } from 'next/font/google';
import { Gift } from 'lucide-react';

const displaySerif = Noto_Serif({ subsets: ['vietnamese', 'latin'], weight: '700', display: 'swap' });

export function VoucherHighlight({ code, text }: { code: string; text: string }) {
  const match = text.match(/^(Giảm\s+\S+)\s*(.*)$/i);
  const headline = match ? match[1] : text;
  const detail = match ? match[2] : '';

  return (
    <div className="relative w-full max-w-[274px] h-[216px] rounded-[18px] bg-gradient-to-b from-[#FDF4DC] to-[#F8E7C2] shadow-[0_6px_14px_rgba(160,110,40,0.18)] px-5 pt-4 pb-5 flex flex-col items-center">
      <span className="absolute inset-[6px] rounded-[14px] border border-dashed border-[#E9C98B]" aria-hidden />
      <p className="relative flex items-center gap-2 text-[17px] leading-6 font-semibold text-[#8A4B1F]">
        <span className="grid place-items-center size-9 rounded-full bg-[#F6DCA6]">
          <Gift className="size-5 text-[#A0522D]" strokeWidth={1.8} />
        </span>
        Ưu đãi hôm nay
      </p>
      <p className={`${displaySerif.className} relative mt-1 text-[32px] leading-[40px] text-[#B3261E]`}>
        {headline}
      </p>
      {detail && <p className="relative text-[17px] leading-6 text-ink text-center">{detail}</p>}
      <p className="relative mt-auto w-full h-10 rounded-xl border border-dashed border-[#6E9A5B] bg-[#F3F1DD] grid place-items-center text-[15px] text-ink">
        <span>
          Nhập mã: <strong className="font-bold text-[#B3261E]">{code}</strong>
        </span>
      </p>
    </div>
  );
}
