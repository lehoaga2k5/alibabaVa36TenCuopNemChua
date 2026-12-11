'use client';

/**
 * Khối "Đánh giá từ khách hàng" — Figma 432:2406.
 * Dữ liệu thật từ bảng reviews (kèm phản hồi của ADMIN). Database chưa lưu ảnh đánh giá
 * và lượt "Hữu ích", nên các phần đó của Figma chưa hiển thị.
 */

import { useMemo, useState } from 'react';
import { UserRound } from 'lucide-react';
import type { PublicReview } from '@/actions/user/catalog';
import { timeAgoVN } from './format';

const PAGE_SIZE = 3;
type ReviewSort = 'newest' | 'oldest' | 'highest' | 'lowest';
const SORT_LABELS: Record<ReviewSort, string> = {
  newest: 'Mới nhất',
  oldest: 'Cũ nhất',
  highest: 'Điểm cao nhất',
  lowest: 'Điểm thấp nhất',
};

export function Stars({ value, size = 21 }: { value: number; size?: number }) {
  return (
    <span className="flex items-center gap-[3px]" aria-label={`${value} trên 5 sao`}>
      {Array.from({ length: 5 }, (_, i) => (
        <img
          key={i}
          src="/images/user/icon-star-27.svg"
          alt=""
          style={{ width: size, height: size }}
          className={i < Math.round(value) ? '' : 'grayscale opacity-30'}
        />
      ))}
    </span>
  );
}

export function ProductReviews({ reviews }: { reviews: PublicReview[] }) {
  const [star, setStar] = useState<number | null>(null);
  const [sort, setSort] = useState<ReviewSort>('newest');
  const [visible, setVisible] = useState(PAGE_SIZE);

  const total = reviews.length;
  const average = total ? reviews.reduce((sum, r) => sum + r.rating, 0) / total : 0;
  const countByStar = [5, 4, 3, 2, 1].map((s) => ({
    star: s,
    count: reviews.filter((r) => r.rating === s).length,
  }));

  const filtered = useMemo(() => {
    const list = star ? reviews.filter((r) => r.rating === star) : [...reviews];
    return list.sort((a, b) => {
      if (sort === 'highest') return b.rating - a.rating || b.createdAt.localeCompare(a.createdAt);
      if (sort === 'lowest') return a.rating - b.rating || b.createdAt.localeCompare(a.createdAt);
      if (sort === 'oldest') return a.createdAt.localeCompare(b.createdAt);
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [reviews, star, sort]);

  const pillBase = 'h-[46.4px] shrink-0 rounded-[23.2px] px-5 text-[16.9px] whitespace-nowrap';

  return (
    <div>
      <div className="mt-4 ml-0 md:ml-2 rounded-[22.5px] bg-[#FDFAF5] flex flex-col md:flex-row md:items-center gap-6 md:gap-0 px-6 py-6 md:py-0 md:h-[183px]">
        <div className="md:w-[243px] md:pl-[76px] flex flex-col items-center">
          <p className="flex items-end">
            <span className="text-[53px] leading-[67.5px] font-bold text-danger-dark">
              {total ? average.toFixed(1) : '0'}
            </span>
            <span className="text-[46.4px] leading-[56px] text-[#A9A8A5]">/</span>
            <span className="pl-[3px] pb-[6px] text-[29.5px] leading-[36.6px] font-bold text-[#91949A]">5</span>
          </p>
          <Stars value={average} size={26.7} />
          <p className="mt-1.5 text-[18.3px] leading-[22.5px] text-ink">({total} đánh giá)</p>
        </div>
        <span className="hidden md:block w-[1.4px] h-[124px] bg-line ml-[67.5px]" />
        <ul className="md:pl-[42px] flex flex-col w-full md:w-[461px]">
          {countByStar.map(({ star: s, count }) => {
            const percent = total ? Math.round((count / total) * 100) : 0;
            return (
              <li key={s} className="flex items-center h-[26.7px]">
                <span className="w-[15.5px] text-[18.3px] leading-[22.5px] text-ink">{s}</span>
                <img src="/images/user/icon-star-27.svg" alt="" className="ml-[1.4px] size-[21px]" />
                <span className="ml-[15.5px] relative h-[11.25px] flex-1 md:flex-none md:w-[299.5px] rounded-[5.6px] bg-[#EEEAE2] overflow-hidden">
                  <span
                    className="absolute inset-y-0 left-0 rounded-[5.6px] bg-[#1D5827]"
                    style={{ width: `${percent}%` }}
                  />
                </span>
                <span className="w-[64.7px] text-right text-[18.3px] leading-[22.5px] text-muted">{percent}%</span>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="mt-6 md:pl-[15.5px] flex flex-wrap items-center gap-[7px]">
        <button
          type="button"
          onClick={() => {
            setStar(null);
            setVisible(PAGE_SIZE);
          }}
          aria-pressed={star === null}
          className={`${pillBase} ${star === null ? 'bg-primary text-white font-bold' : 'border-[1.4px] border-line text-ink'}`}
        >
          Tất cả ({total})
        </button>
        {countByStar.map(({ star: s, count }) => (
          <button
            key={s}
            type="button"
            onClick={() => {
              setStar(s);
              setVisible(PAGE_SIZE);
            }}
            aria-pressed={star === s}
            className={`${pillBase} ${star === s ? 'bg-primary text-white font-bold' : 'border-[1.4px] border-line text-ink hover:border-primary'}`}
          >
            {s} sao ({count})
          </button>
        ))}
        <label className={`${pillBase} relative ml-auto flex items-center gap-3 border-[1.4px] border-line font-bold text-ink focus-within:outline-2 focus-within:outline-primary`}>
          {SORT_LABELS[sort]}
          <span aria-hidden className="text-base">﹀</span>
          <select
            aria-label="Sắp xếp đánh giá"
            value={sort}
            onChange={(event) => setSort(event.target.value as ReviewSort)}
            className="absolute inset-0 size-full cursor-pointer opacity-0"
          >
            {Object.entries(SORT_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {filtered.length === 0 ? (
        <p className="mt-8 md:pl-[21px] text-[18.3px] text-ink-secondary">
          {total === 0
            ? 'Chưa có đánh giá nào. Khách đã mua và nhận hàng có thể đánh giá trong mục "Đơn hàng của tôi".'
            : `Chưa có đánh giá ${star} sao.`}
        </p>
      ) : (
        <ul className="mt-2">
          {filtered.slice(0, visible).map((review, index) => (
            <li key={review.id} className="md:pl-[21px]">
              {index > 0 && <div className="ml-[81.5px] h-[1.4px] bg-line" aria-hidden />}
              <article className="flex gap-[22.5px] pt-[25px] pb-3">
                <span className="grid place-items-center size-[59px] shrink-0 rounded-full bg-[#ECE7DF]">
                  <UserRound className="size-9 text-[#BDB5AA] fill-[#BDB5AA]" strokeWidth={1} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[18.3px] leading-[25px] font-bold text-ink">{review.customerName}</p>
                  <p className="flex items-center gap-3 h-[26.7px]">
                    <Stars value={review.rating} />
                    <span className="text-[15.5px] leading-[18.3px] text-muted">·&nbsp;&nbsp;{timeAgoVN(review.createdAt)}</span>
                  </p>
                  <p className="pt-[7px] text-[18.3px] leading-[22.5px] text-ink whitespace-pre-line">{review.comment}</p>
                  {review.adminReply && (
                    <div className="mt-3 rounded-xl border-l-4 border-primary bg-[#F6F8E6] px-4 py-3">
                      <p className="text-sm font-semibold text-primary">Phản hồi từ Nem Chua 36</p>
                      <p className="mt-1 text-base leading-6 text-ink-secondary whitespace-pre-line">{review.adminReply}</p>
                    </div>
                  )}
                </div>
              </article>
            </li>
          ))}
        </ul>
      )}

      {filtered.length > visible && (
        <div className="mt-5 flex justify-center">
          <button
            type="button"
            onClick={() => setVisible((v) => v + PAGE_SIZE)}
            className="h-[53.4px] w-[289.7px] rounded-full border-[1.4px] border-primary flex items-center justify-center gap-4 text-[20px] font-bold text-primary hover:bg-primary/5"
          >
            Xem thêm đánh giá
            <span aria-hidden>﹀</span>
          </button>
        </div>
      )}
    </div>
  );
}
