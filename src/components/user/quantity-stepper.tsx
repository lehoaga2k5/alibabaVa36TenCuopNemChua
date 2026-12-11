'use client';

/** Bộ chọn số lượng dạng viên thuốc (Figma: "Bộ chọn số lượng" trong Giỏ hàng nổi). */
export function QuantityStepper({
  value,
  max,
  onChange,
  label,
  size = 'sm',
}: {
  value: number;
  max: number;
  onChange: (next: number) => void;
  label: string;
  size?: 'sm' | 'lg';
}) {
  const isLarge = size === 'lg';
  return (
    <div
      className={`flex items-center justify-between rounded-full border-[1.5px] border-[#E2E8CF] bg-white ${isLarge ? 'h-12 w-[140px] px-4' : 'h-9 w-[99px] px-[10px]'}`}
    >
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        disabled={value <= 1}
        aria-label={`Giảm số lượng ${label}`}
        className="grid place-items-center size-6 rounded-full hover:bg-surface disabled:opacity-35 disabled:hover:bg-transparent"
      >
        <img src="/images/user/icon-minus.svg" alt="" className={isLarge ? 'size-[18px]' : 'size-[14.5px]'} />
      </button>
      <span
        className={`font-bold text-primary text-center tabular-nums ${isLarge ? 'text-[20px]' : 'text-[16.5px]'}`}
        aria-live="polite"
      >
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label={`Tăng số lượng ${label}`}
        className="grid place-items-center size-6 rounded-full hover:bg-surface disabled:opacity-35 disabled:hover:bg-transparent"
      >
        <img src="/images/user/icon-plus.svg" alt="" className={isLarge ? 'size-[18px]' : 'size-[14.5px]'} />
      </button>
    </div>
  );
}
