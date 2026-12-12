'use client';

/**
 * Khối "Đánh giá từ khách hàng" — Figma 432:2406.
 * Tổng quan điểm + dải ảnh khách gửi, bộ lọc theo sao, từng đánh giá có ảnh đại diện, ảnh đính kèm,
 * nút "Hữu ích (n)" và menu ⋮ để phản hồi. Bấm vào ảnh để xem lớn.
 */

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState, useTransition } from 'react';
import { ChevronLeft, ChevronRight, EllipsisVertical, X } from 'lucide-react';
import type { PublicReview, ReviewReplyView } from '@/actions/user/catalog';
import { replyToReviewAction, toggleReviewHelpfulAction } from '@/actions/user/review-community';
import { Avatar } from './avatar';
import { timeAgoVN } from './format';
import { REPLY_MAX_LENGTH } from './review-rules';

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

/** Biểu tượng ngón cái "Hữu ích" (vẽ lại từ Figma để đổi màu khi đã bấm). */
function ThumbIcon({ active }: { active: boolean }) {
  return (
    <svg viewBox="0 0 21.0938 22.5" className="h-[22.5px] w-[21px]" aria-hidden>
      <path
        d="M1.75781 9.375H5.27344V20.625H1.75781V9.375ZM6.15234 9.375L10.5469 1.875C12.3047 1.875 13.1836 2.8125 12.3047 6.5625L11.4258 9.375H17.5781C19.3359 9.375 19.3359 11.25 19.3359 12.1875L17.5781 18.75C17.5781 19.6875 16.6992 20.625 14.9414 20.625H6.15234V9.375Z"
        fill={active ? '#BED5BF' : 'none'}
        stroke="currentColor"
        strokeWidth="2.32"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* ---------- Xem ảnh lớn ---------- */

function PhotoViewer({
  photos,
  index,
  onIndex,
  onClose,
}: {
  photos: string[];
  index: number;
  onIndex: (next: number) => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const go = (step: number) => onIndex((index + step + photos.length) % photos.length);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(event) => event.target === ref.current && ref.current?.close()}
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight') go(1);
        if (event.key === 'ArrowLeft') go(-1);
      }}
      aria-label="Ảnh khách hàng gửi"
      className="m-auto max-h-[92vh] max-w-[min(92vw,960px)] overflow-visible bg-transparent p-0 backdrop:bg-black/70"
    >
      <div className="relative">
        <img
          src={photos[index]}
          alt={`Ảnh khách hàng ${index + 1} trên ${photos.length}`}
          className="max-h-[80vh] max-w-full rounded-2xl object-contain bg-white"
        />
        <button
          type="button"
          onClick={() => ref.current?.close()}
          aria-label="Đóng"
          className="absolute -top-4 -right-4 grid size-10 place-items-center rounded-full bg-white text-ink shadow focus-visible:outline-2 focus-visible:outline-primary"
        >
          <X className="size-5" />
        </button>
        {photos.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Ảnh trước"
              className="absolute left-3 top-1/2 -translate-y-1/2 grid size-11 place-items-center rounded-full bg-white/90 text-ink hover:bg-white focus-visible:outline-2 focus-visible:outline-primary"
            >
              <ChevronLeft className="size-6" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Ảnh sau"
              className="absolute right-3 top-1/2 -translate-y-1/2 grid size-11 place-items-center rounded-full bg-white/90 text-ink hover:bg-white focus-visible:outline-2 focus-visible:outline-primary"
            >
              <ChevronRight className="size-6" />
            </button>
            <p className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-black/60 px-3 py-1 text-sm text-white">
              {index + 1} / {photos.length}
            </p>
          </>
        )}
      </div>
    </dialog>
  );
}

/* ---------- Một đánh giá ---------- */

interface ReviewRowProps {
  review: PublicReview;
  isLoggedIn: boolean;
  loginHref: string;
  onOpenPhotos: (photos: string[], index: number) => void;
}

function ReviewRow({ review, isLoggedIn, loginHref, onOpenPhotos }: ReviewRowProps) {
  const [helpful, setHelpful] = useState({ count: review.helpfulCount, helped: review.helpedByViewer });
  const [replies, setReplies] = useState<ReviewReplyView[]>(review.replies);
  const [menuOpen, setMenuOpen] = useState(false);
  const [composing, setComposing] = useState(false);
  const [draft, setDraft] = useState('');
  const [notice, setNotice] = useState<{ text: string; needLogin?: boolean } | null>(null);
  const [helpfulPending, startHelpful] = useTransition();
  const [replyPending, startReply] = useTransition();
  const menuRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const close = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  useEffect(() => {
    if (composing) textareaRef.current?.focus();
  }, [composing]);

  function toggleHelpful() {
    if (!isLoggedIn) {
      setNotice({ text: 'Đăng nhập để bấm Hữu ích cho đánh giá này.', needLogin: true });
      return;
    }
    const before = helpful;
    // Đổi ngay trên màn hình, máy chủ trả về số chính xác sau.
    setHelpful({ helped: !before.helped, count: before.count + (before.helped ? -1 : 1) });
    setNotice(null);
    startHelpful(async () => {
      const result = await toggleReviewHelpfulAction(review.id).catch(() => null);
      if (result?.ok) {
        setHelpful({ helped: result.helped, count: result.count });
        return;
      }
      setHelpful(before);
      setNotice({
        text: result?.message ?? 'Không kết nối được máy chủ. Vui lòng thử lại.',
        needLogin: result?.needLogin,
      });
    });
  }

  function openComposer() {
    setMenuOpen(false);
    if (!isLoggedIn) {
      setNotice({ text: 'Đăng nhập để phản hồi đánh giá này.', needLogin: true });
      return;
    }
    setNotice(null);
    setComposing(true);
  }

  function sendReply() {
    const content = draft.trim();
    if (!content) {
      setNotice({ text: 'Vui lòng nhập nội dung phản hồi.' });
      return;
    }
    startReply(async () => {
      const result = await replyToReviewAction(review.id, content).catch(() => null);
      if (result?.ok) {
        setReplies((list) => [...list, result.reply]);
        setDraft('');
        setComposing(false);
        setNotice(null);
        return;
      }
      setNotice({
        text: result?.message ?? 'Không kết nối được máy chủ. Vui lòng thử lại.',
        needLogin: result?.needLogin,
      });
    });
  }

  const actions = (
    <div className="flex items-start gap-[11px]">
      <button
        type="button"
        onClick={toggleHelpful}
        disabled={helpfulPending || review.writtenByViewer}
        aria-pressed={helpful.helped}
        title={review.writtenByViewer ? 'Đây là đánh giá của bạn' : undefined}
        className={`flex h-[35px] items-center gap-[8.4px] rounded-lg px-1 text-[15.5px] leading-[18.3px] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-default ${
          helpful.helped ? 'text-primary font-semibold' : 'text-muted hover:text-primary'
        }`}
      >
        <ThumbIcon active={helpful.helped} />
        Hữu ích ({helpful.count})
      </button>
      <div ref={menuRef} className="relative">
        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          aria-label={`Thao tác với đánh giá của ${review.customerName}`}
          className="grid h-[35px] w-[21px] place-items-center rounded text-primary hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-primary"
        >
          <EllipsisVertical className="size-5" />
        </button>
        {menuOpen && (
          <div
            role="menu"
            className="absolute right-0 top-[calc(100%+4px)] z-20 w-[180px] rounded-2xl bg-white p-2 drop-shadow-[0px_4px_21px_#00000014]"
          >
            <button
              type="button"
              role="menuitem"
              onClick={openComposer}
              className="w-full rounded-xl px-4 py-2 text-left text-sm leading-5 font-semibold text-ink hover:bg-[#BED5BF] hover:text-primary focus-visible:bg-[#BED5BF] focus-visible:outline-none"
            >
              Phản hồi
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <article className="grid grid-cols-[59px_1fr] md:grid-cols-[59px_1fr_auto] gap-x-[22.5px] pt-[25px] pb-3">
      <Avatar name={review.customerName} src={review.customerAvatar} size={59} />
      <div className="min-w-0">
        <p className="text-[18.3px] leading-[25px] font-bold text-ink">{review.customerName}</p>
        <p className="flex items-center gap-3 h-[26.7px]">
          <Stars value={review.rating} />
          <span className="text-[15.5px] leading-[18.3px] text-muted">·&nbsp;&nbsp;{timeAgoVN(review.createdAt)}</span>
        </p>
        <p className="pt-[7px] text-[18.3px] leading-[22.5px] text-ink whitespace-pre-line">{review.comment}</p>

        {review.images.length > 0 && (
          <ul className="flex flex-wrap gap-[15.5px] pt-[7px]">
            {review.images.map((src, i) => (
              <li key={src}>
                <button
                  type="button"
                  onClick={() => onOpenPhotos(review.images, i)}
                  aria-label={`Xem ảnh ${i + 1} của ${review.customerName}`}
                  className="block h-[81.5px] w-[101px] overflow-hidden rounded-[12.66px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <img src={src} alt="" className="size-full object-cover transition-transform duration-200 hover:scale-105" />
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="md:hidden mt-2">{actions}</div>

        {review.adminReply && (
          <div className="mt-3 rounded-xl border-l-4 border-primary bg-[#F6F8E6] px-4 py-3">
            <p className="text-sm font-semibold text-primary">Phản hồi từ Nem Chua 36</p>
            <p className="mt-1 text-base leading-6 text-ink-secondary whitespace-pre-line">{review.adminReply}</p>
          </div>
        )}

        {replies.length > 0 && (
          <ul className="mt-3 flex flex-col gap-3 border-l-2 border-[#ECE9E3] pl-4">
            {replies.map((reply) => (
              <li key={reply.id} className="flex gap-3">
                <Avatar name={reply.authorName} src={reply.authorAvatar} size={36} />
                <div className="min-w-0">
                  <p className="text-[15.5px] leading-5">
                    <span className="font-bold text-ink">{reply.authorName}</span>
                    <span className="text-muted">&nbsp;·&nbsp;{timeAgoVN(reply.createdAt)}</span>
                  </p>
                  <p className="mt-0.5 text-base leading-6 text-ink-secondary whitespace-pre-line break-words">{reply.content}</p>
                </div>
              </li>
            ))}
          </ul>
        )}

        {composing && (
          <form
            className="mt-3"
            onSubmit={(event) => {
              event.preventDefault();
              sendReply();
            }}
          >
            <label htmlFor={`reply-${review.id}`} className="sr-only">
              Phản hồi đánh giá của {review.customerName}
            </label>
            <textarea
              id={`reply-${review.id}`}
              ref={textareaRef}
              value={draft}
              onChange={(event) => setDraft(event.target.value.slice(0, REPLY_MAX_LENGTH))}
              rows={3}
              placeholder={`Phản hồi ${review.customerName}...`}
              className="w-full resize-none rounded-2xl border border-line bg-white px-4 py-3 text-base leading-6 text-ink placeholder:text-muted focus:border-primary focus:outline-none"
            />
            <div className="mt-2 flex items-center justify-between gap-3">
              <span className="text-sm text-muted">
                {draft.length}/{REPLY_MAX_LENGTH}
              </span>
              <span className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setComposing(false);
                    setNotice(null);
                  }}
                  className="h-10 rounded-full px-5 text-sm font-semibold text-ink hover:bg-black/5"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={replyPending}
                  className="h-10 rounded-full bg-primary px-5 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-60"
                >
                  {replyPending ? 'Đang gửi...' : 'Gửi phản hồi'}
                </button>
              </span>
            </div>
          </form>
        )}

        {notice && (
          <p role="status" className="mt-2 text-sm text-danger-dark">
            {notice.text}{' '}
            {notice.needLogin && (
              <Link href={loginHref} className="font-semibold text-primary underline underline-offset-2">
                Đăng nhập
              </Link>
            )}
          </p>
        )}
      </div>
      <div className="hidden md:block pl-[25px] pt-[4.2px]">{actions}</div>
    </article>
  );
}

/* ---------- Cả khối ---------- */

export function ProductReviews({
  reviews,
  isLoggedIn,
  loginHref,
}: {
  reviews: PublicReview[];
  isLoggedIn: boolean;
  loginHref: string;
}) {
  const [star, setStar] = useState<number | null>(null);
  const [sort, setSort] = useState<ReviewSort>('newest');
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [viewer, setViewer] = useState<{ photos: string[]; index: number } | null>(null);

  const total = reviews.length;
  const average = total ? reviews.reduce((sum, r) => sum + r.rating, 0) / total : 0;
  const countByStar = [5, 4, 3, 2, 1].map((s) => ({
    star: s,
    count: reviews.filter((r) => r.rating === s).length,
  }));
  const allPhotos = useMemo(() => reviews.flatMap((r) => r.images), [reviews]);
  // Figma: 3 ảnh + ô thứ tư phủ tối ghi "+N" khi còn nhiều ảnh hơn.
  const stripPhotos = allPhotos.length > 4 ? allPhotos.slice(0, 4) : allPhotos;
  const morePhotos = allPhotos.length > 4 ? allPhotos.length - 3 : 0;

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
      <div className="mt-4 ml-0 md:ml-2 rounded-[22.5px] bg-[#FDFAF5] flex flex-col lg:flex-row lg:items-center gap-6 lg:gap-0 px-6 lg:px-0 py-6 lg:py-0 lg:h-[183px]">
        <div className="lg:w-[243px] lg:pl-[76px] flex flex-col items-center">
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
        <span className="hidden lg:block w-[1.4px] h-[124px] bg-line ml-[67.5px]" />
        <ul className="lg:pl-[42px] flex flex-col w-full lg:w-[461px]">
          {countByStar.map(({ star: s, count }) => {
            const percent = total ? Math.round((count / total) * 100) : 0;
            return (
              <li key={s} className="flex items-center h-[26.7px]">
                <span className="w-[15.5px] text-[18.3px] leading-[22.5px] text-ink">{s}</span>
                <img src="/images/user/icon-star-27.svg" alt="" className="ml-[1.4px] size-[21px]" />
                <span className="ml-[15.5px] relative h-[11.25px] flex-1 lg:flex-none lg:w-[299.5px] rounded-[5.6px] bg-[#EEEAE2] overflow-hidden">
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
        {stripPhotos.length > 0 && (
          <>
            <span className="hidden lg:block w-[1.4px] h-[124px] bg-line ml-[39.4px]" />
            <ul className="lg:pl-[36.5px] flex gap-2 overflow-x-auto lg:overflow-visible" aria-label="Ảnh từ khách hàng">
              {stripPhotos.map((src, i) => {
                const isMore = morePhotos > 0 && i === stripPhotos.length - 1;
                return (
                  <li key={src} className="shrink-0">
                    <button
                      type="button"
                      onClick={() => setViewer({ photos: allPhotos, index: i })}
                      aria-label={isMore ? `Xem tất cả ${allPhotos.length} ảnh khách hàng` : `Xem ảnh khách hàng ${i + 1}`}
                      className="relative block h-[104px] w-[97px] overflow-hidden rounded-[12.66px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                    >
                      <img src={src} alt="" className="size-full object-cover" />
                      {isMore && (
                        <span className="absolute inset-0 grid place-items-center bg-black/45 text-[25.3px] leading-[31px] font-bold text-white">
                          +{morePhotos}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </>
        )}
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
              {index > 0 && <div className="ml-[81.5px] h-[1.4px] bg-[#ECE9E3]" aria-hidden />}
              <ReviewRow
                review={review}
                isLoggedIn={isLoggedIn}
                loginHref={loginHref}
                onOpenPhotos={(photos, i) => setViewer({ photos, index: i })}
              />
            </li>
          ))}
        </ul>
      )}

      {filtered.length > visible && (
        <div className="mt-5 flex justify-center">
          <button
            type="button"
            onClick={() => setVisible((v) => v + PAGE_SIZE)}
            className="h-[53.4px] w-[289.7px] rounded-full border-[1.4px] border-[#60926A] flex items-center justify-center gap-4 text-[20px] font-bold text-primary hover:bg-primary/5"
          >
            Xem thêm đánh giá
            <span aria-hidden>﹀</span>
          </button>
        </div>
      )}

      {viewer && (
        <PhotoViewer
          photos={viewer.photos}
          index={viewer.index}
          onIndex={(index) => setViewer({ ...viewer, index })}
          onClose={() => setViewer(null)}
        />
      )}
    </div>
  );
}
