'use client';

/**
 * Đánh giá sản phẩm trong đơn đã giao — Figma 657:7377 (nội dung 657:7387).
 * "Ảnh thực tế" (657:7403 / 657:7462): ảnh được thu nhỏ và bỏ thông tin vị trí ngay trên trình duyệt,
 * tải lên /danh-gia/anh rồi gắn vào đánh giá khi bấm Gửi (cột danh_gia.anh_danh_gia).
 * Chưa làm nút "Hiển thị tên / ẩn danh" vì bảng reviews chưa có cột lưu.
 */

import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import type { ReviewTarget } from '@/actions/user/review-queries';
import { submitReviewsAction } from '@/actions/user/reviews';
import { formatDateTimeVN, formatDateVN } from './format';
import {
  QUICK_TAGS,
  RATING_LABEL,
  REVIEW_MAX_LENGTH,
  REVIEW_PHOTO_MAX,
  REVIEW_PHOTO_MAX_BYTES,
  REVIEW_PHOTO_UPLOAD_URL,
  type QuickTag,
} from './review-rules';
import { ReviewSuccessDialog } from './review-success-dialog';

interface Draft {
  rating: number;
  tags: QuickTag[];
  comment: string;
  /** Ảnh đã tải lên xong (đường dẫn /uploads/danh-gia/...). */
  photos: string[];
}

const EMPTY_DRAFT: Draft = { rating: 0, tags: [], comment: '', photos: [] };

/**
 * Thu nhỏ ảnh còn cạnh dài tối đa 1600px và lưu lại dạng JPG.
 * Vẽ lại qua canvas nên thông tin đi kèm ảnh (vị trí GPS, máy chụp) không bị gửi lên.
 */
async function prepareReviewPhoto(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext('2d');
  if (!context) throw new Error('canvas');
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('encode'))), 'image/jpeg', 0.86)
  );
}

async function uploadReviewPhoto(file: File): Promise<string> {
  let blob: Blob;
  try {
    blob = await prepareReviewPhoto(file);
  } catch {
    throw new Error(`Không mở được ảnh "${file.name}". Vui lòng chọn ảnh JPG, PNG hoặc WebP.`);
  }
  if (blob.size > REVIEW_PHOTO_MAX_BYTES) throw new Error(`Ảnh "${file.name}" lớn hơn 5MB.`);

  const body = new FormData();
  body.append('photo', blob, 'anh-danh-gia.jpg');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 30_000);
  try {
    const response = await fetch(REVIEW_PHOTO_UPLOAD_URL, { method: 'POST', body, signal: controller.signal });
    const data = (await response.json().catch(() => null)) as { ok?: boolean; url?: string; message?: string } | null;
    if (!response.ok || !data?.ok || !data.url) throw new Error(data?.message ?? 'Không tải được ảnh lên.');
    return data.url;
  } catch (error) {
    if (error instanceof Error && error.name !== 'AbortError' && error.message !== 'Failed to fetch') throw error;
    throw new Error('Không tải được ảnh lên. Vui lòng kiểm tra kết nối mạng rồi thử lại.');
  } finally {
    clearTimeout(timer);
  }
}

/** Ô "Ảnh thực tế" — Figma 657:7403 (đã có ảnh) và 657:7462 (chưa có ảnh). */
function PhotosField({
  productName,
  photos,
  onChange,
}: {
  productName: string;
  photos: string[];
  onChange: (update: (draft: Draft) => Draft) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(0);
  const [error, setError] = useState('');
  const slotsLeft = REVIEW_PHOTO_MAX - photos.length - uploading;

  async function addFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    const picked = Array.from(files).slice(0, Math.max(0, slotsLeft));
    setError(files.length > picked.length ? `Chỉ thêm được tối đa ${REVIEW_PHOTO_MAX} ảnh.` : '');
    setUploading((n) => n + picked.length);
    for (const file of picked) {
      try {
        const url = await uploadReviewPhoto(file);
        onChange((d) => ({ ...d, photos: [...d.photos, url].slice(0, REVIEW_PHOTO_MAX) }));
      } catch (uploadError) {
        setError(uploadError instanceof Error ? uploadError.message : 'Không tải được ảnh lên.');
      } finally {
        setUploading((n) => n - 1);
      }
    }
  }

  const openPicker = () => inputRef.current?.click();

  return (
    <div className="pt-3 lg:pt-0 lg:pl-[3.4px]">
      <p className="h-[23.1px] text-[12.5px] leading-[17px] text-[#2C2D2C]">
        <b className="font-semibold">Ảnh thực tế</b> (tối đa {REVIEW_PHOTO_MAX} ảnh)
      </p>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        hidden
        aria-label={`Thêm ảnh thực tế cho ${productName}`}
        onChange={(event) => {
          void addFiles(event.target.files);
          event.target.value = '';
        }}
      />
      {photos.length === 0 && uploading === 0 ? (
        <button
          type="button"
          onClick={openPicker}
          className="flex h-[88px] w-full max-w-[320px] flex-col items-center rounded-lg border border-dashed border-[#9CC49B] bg-[#F5F9EE] pt-[5.5px] hover:bg-[#EDF4E0] focus-visible:outline-2 focus-visible:outline-primary-focus"
        >
          <img src="/images/user/rv-camera.svg" alt="" className="size-9" />
          <span className="text-[13.5px] leading-5 font-bold text-[#144F1E]">Thêm ảnh</span>
          <span className="text-[10.7px] leading-[14px] text-[#6F726E]">(Tối đa {REVIEW_PHOTO_MAX} ảnh, mỗi ảnh ≤ 5MB)</span>
        </button>
      ) : (
        <ul className="flex flex-wrap gap-[12.5px] pt-1">
          {photos.map((url, index) => (
            <li key={url} className="relative h-[76px] w-[95px] shrink-0">
              <img src={url} alt={`Ảnh ${index + 1} của ${productName}`} className="size-full rounded-[10px] object-cover" />
              <button
                type="button"
                onClick={() => onChange((d) => ({ ...d, photos: d.photos.filter((p) => p !== url) }))}
                aria-label={`Xóa ảnh ${index + 1}`}
                className="absolute -top-[3px] left-[75.5px] grid size-[22px] place-items-center rounded-full bg-white drop-shadow-[0px_1px_1.5px_#0000002e] hover:bg-[#F3F3F3] focus-visible:outline-2 focus-visible:outline-primary-focus"
              >
                <img src="/images/user/rv-photo-remove.svg" alt="" className="size-[14px]" />
              </button>
            </li>
          ))}
          {Array.from({ length: uploading }, (_, i) => (
            <li
              key={`dang-tai-${i}`}
              className="grid h-[76px] w-[95px] shrink-0 place-items-center rounded-[10px] bg-[#EEF3E4] text-[11.2px] text-[#2E7A3A]"
            >
              Đang tải...
            </li>
          ))}
          {slotsLeft > 0 && (
            <li>
              <button
                type="button"
                onClick={openPicker}
                className="flex h-[77px] w-[90px] flex-col items-center justify-center gap-px rounded-lg border border-dashed border-[#9CC49B] bg-[#F3F8EA] pb-1.5 hover:bg-[#EAF2DC] focus-visible:outline-2 focus-visible:outline-primary-focus"
              >
                <img src="/images/user/rv-photo-add.svg" alt="" className="size-[30px]" />
                <span className="text-[11.2px] leading-[15px] font-medium text-[#2E7A3A]">Thêm ảnh</span>
              </button>
            </li>
          )}
        </ul>
      )}
      {error && (
        <p role="alert" className="mt-1.5 max-w-[320px] text-[11.6px] leading-4 text-[#D44300]">
          {error}
        </p>
      )}
    </div>
  );
}

const TAG_ICON: Record<QuickTag, string> = {
  Ngon: '/images/user/rv-thumbs-up.svg',
  'Đóng gói đẹp': '/images/user/rv-package.svg',
  'Giao nhanh': '/images/user/rv-truck.svg',
  'Đáng mua lại': '/images/user/rv-heart.svg',
};

const CARD =
  'rounded-2xl border border-[#EEE6DC] bg-[#FEFBF7] drop-shadow-[0px_4px_8px_#9A6E4012]';
const SIDE_CARD = 'rounded-2xl border border-[#F0E8DE] bg-[#FDF9F3] drop-shadow-[0px_4px_8px_#9A6E4012]';

function Stars({
  value,
  onChange,
  name,
}: {
  value: number;
  onChange?: (value: number) => void;
  name: string;
}) {
  if (!onChange) {
    return (
      <span className="flex gap-[6.25px]" aria-label={`${value} trên 5 sao`}>
        {[1, 2, 3, 4, 5].map((star) => (
          <img
            key={star}
            src={star <= value ? '/images/user/rv-star-filled.svg' : '/images/user/rv-star-empty.svg'}
            alt=""
            className="size-[22px]"
          />
        ))}
      </span>
    );
  }
  return (
    <span role="radiogroup" aria-label={`Số sao cho ${name}`} className="flex gap-[6.25px]">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          role="radio"
          aria-checked={value === star}
          aria-label={`${star} sao`}
          onClick={() => onChange(star)}
          className="rounded-sm transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus"
        >
          <img
            src={star <= value ? '/images/user/rv-star-filled.svg' : '/images/user/rv-star-empty.svg'}
            alt=""
            className="size-[26.5px]"
          />
        </button>
      ))}
    </span>
  );
}

function ProductInfo({ target }: { target: ReviewTarget }) {
  return (
    <div className="flex min-w-0 items-start gap-[11px] lg:w-[408px] lg:shrink-0 lg:pr-[30px]">
      {target.imageUrl ? (
        <img src={target.imageUrl} alt={target.name} className="h-[110px] w-[148px] shrink-0 rounded-[10px] object-cover" />
      ) : (
        <span className="h-[110px] w-[148px] shrink-0 rounded-[10px] bg-surface" />
      )}
      <div className="min-w-0 pt-[2px]">
        <p className="text-[16.4px] leading-[22px] font-semibold text-[#0A0A0B]">{target.name}</p>
        <p className="mt-1 text-[13.6px] leading-[19px] text-[#535559]">{target.spec}</p>
        {target.fromCombo && (
          <p className="mt-0.5 text-[12.5px] leading-[17px] text-[#535559]">Trong {target.fromCombo}</p>
        )}
        <p className="mt-[10px] text-[13.8px] leading-[18px] text-[#303137]">
          Số lượng: <b className="text-[13.5px] text-[#111]">x{target.quantity}</b>
        </p>
      </div>
    </div>
  );
}

function ReviewedCard({ target, reviewerName }: { target: ReviewTarget; reviewerName: string }) {
  const review = target.review;
  if (!review) return null;
  return (
    <article className={`${CARD} flex flex-col gap-4 p-4 lg:flex-row lg:gap-0`}>
      <ProductInfo target={target} />
      <div className="flex min-w-0 flex-1 flex-col gap-3 pt-[10px]">
        <div className="flex flex-wrap items-center gap-3">
          <Stars value={review.rating} name={target.name} />
          <span className="flex h-6 items-center rounded-xl bg-[#EBF8C8] px-[10px] text-[11.6px] font-medium text-[#2B5D23]">
            Đã đánh giá ngày {formatDateVN(review.createdAt)}
          </span>
        </div>
        {review.comment && <p className="text-[13.6px] leading-5 whitespace-pre-line text-[#434243]">{review.comment}</p>}
        {review.images.length > 0 && (
          <ul className="flex flex-wrap gap-2">
            {review.images.map((url, index) => (
              <li key={url}>
                <img src={url} alt={`Ảnh ${index + 1} bạn gửi`} className="h-[64px] w-[80px] rounded-lg object-cover" />
              </li>
            ))}
          </ul>
        )}
        <p className="flex items-center gap-[5px] text-[11.6px] text-[#636363]">
          <img src="/images/user/rv-user.svg" alt="" className="size-[22.5px]" />
          Đánh giá bởi <b className="font-semibold text-[#24502A]">{reviewerName}</b>
        </p>
        {review.adminReply ? (
          <div className="rounded-[10px] border border-[#D8E8BF] bg-[#F2F7E2] px-3 py-2">
            <p className="text-[12.4px] font-semibold text-[#0B4211]">Phản hồi từ Nem Chua 36</p>
            <p className="mt-0.5 text-[13px] leading-5 whitespace-pre-line text-[#3E433E]">{review.adminReply}</p>
          </div>
        ) : (
          <p className="text-[12.4px] text-[#7D7360]">Cửa hàng chưa phản hồi đánh giá này.</p>
        )}
      </div>
    </article>
  );
}

function ReviewFormCard({
  target,
  draft,
  error,
  reviewerName,
  onChange,
}: {
  target: ReviewTarget;
  draft: Draft;
  error?: string;
  reviewerName: string;
  /** Nhận hàm cập nhật để luôn dựa trên bản nháp mới nhất (bấm nhanh liên tiếp không bị mất lựa chọn). */
  onChange: (update: (draft: Draft) => Draft) => void;
}) {
  const fieldId = `review-${target.productId}`;
  return (
    <article className={`${CARD} flex flex-col gap-4 p-4 lg:flex-row lg:gap-0 lg:pt-0 lg:pr-4 lg:pb-[14px] lg:pl-4`}>
      <div className="lg:pt-4">
        <ProductInfo target={target} />
        <PhotosField productName={target.name} photos={draft.photos} onChange={onChange} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col lg:pt-[10.4px]">
        <div className="pb-[15.5px] lg:pl-[20.8px]">
          <p className="h-[19.2px] text-[12.4px] leading-4 font-semibold text-[#262426]">
            Đánh giá sản phẩm <span className="text-[#E53935]">*</span>
          </p>
          <div className="flex flex-wrap items-center gap-y-2">
            <span className="pr-[15.7px]">
              <Stars
                value={draft.rating}
                name={target.name}
                onChange={(rating) => onChange((d) => ({ ...d, rating }))}
              />
            </span>
            {draft.rating ? (
              <span className="flex h-6 items-center rounded-xl bg-[#EBF8C8] pr-[10px] pl-[10.35px] text-[11.6px] leading-[15px] font-medium text-[#2B5D23]">
                {RATING_LABEL[draft.rating]}
              </span>
            ) : (
              <span className="flex h-6 items-center rounded-xl bg-[#FCEFD4] pr-[10px] pl-[10.35px] text-[10.6px] leading-[14px] text-[#7D7360]">
                Chọn số sao để đánh giá
              </span>
            )}
          </div>
        </div>

        <fieldset className="pb-[12.4px] lg:pl-[3.4px]">
          <legend className="h-[19.3px] text-[11.8px] leading-4 text-[#363636]">
            <b className="font-semibold">Cảm nhận nhanh</b> (có thể chọn nhiều)
          </legend>
          <div className="flex flex-wrap gap-[7px]">
            {QUICK_TAGS.map((tag) => {
              const on = draft.tags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  aria-pressed={on}
                  onClick={() =>
                    onChange((d) => ({
                      ...d,
                      tags: d.tags.includes(tag) ? d.tags.filter((t) => t !== tag) : [...d.tags, tag],
                    }))
                  }
                  className={`flex h-[31px] items-center rounded-full text-[12px] leading-4 font-medium whitespace-nowrap ${
                    on
                      ? 'gap-[3.2px] border border-[#CBE0A6] bg-[#E6F4C1] pr-[11px] pl-[9.8px] text-[#134713] drop-shadow-[0px_1px_1px_#3C6E1E14]'
                      : 'gap-[5px] border-[1.2px] border-[#A9C8A2] bg-[#FAFBEB] pr-[9.5px] pl-[13px] text-[#235523] hover:bg-[#F1F6DE]'
                  }`}
                >
                  <img
                    src={on ? '/images/user/rv-check.svg' : TAG_ICON[tag]}
                    alt=""
                    className={on ? 'size-[19.5px]' : 'size-[18px]'}
                  />
                  {tag}
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="pb-[13px] lg:pl-[2px]">
          <label htmlFor={fieldId} className="block h-[19.6px] text-[12.4px] leading-4 font-semibold text-[#1F1F1F]">
            Chia sẻ cảm nhận của bạn
          </label>
          <div className="flex flex-col rounded-[10px] border border-[#E3DFDA] bg-[#FFFDFA] pt-1 pr-[9.4px] pb-1 pl-[11.4px] focus-within:border-primary-focus lg:max-w-[487px]">
            <textarea
              id={fieldId}
              value={draft.comment}
              onChange={(event) => {
                const comment = event.target.value.slice(0, REVIEW_MAX_LENGTH);
                onChange((d) => ({ ...d, comment }));
              }}
              maxLength={REVIEW_MAX_LENGTH}
              rows={2}
              placeholder="Hãy chia sẻ cảm nhận của bạn về sản phẩm này nhé..."
              className="h-[46px] resize-none bg-transparent text-[12.8px] leading-5 text-[#434243] outline-none placeholder:text-[#9B9B9A]"
            />
            <span className="text-right text-[10.3px] leading-[14px] text-[#838384]">
              {draft.comment.length}/{REVIEW_MAX_LENGTH}
            </span>
          </div>
        </div>

        {error && (
          <p role="alert" className="mb-2 text-[12.4px] text-[#D44300]">
            {error}
          </p>
        )}
        <p className="flex items-center gap-[5px] text-[11.6px] leading-[15px] text-[#636363]">
          <img src="/images/user/rv-user.svg" alt="" className="size-[22.5px]" />
          Đánh giá bởi <b className="font-semibold text-[#24502A]">{reviewerName}</b>
        </p>
      </div>
    </article>
  );
}

function OrderInfoCard({ code, createdAt, deliveredAt }: { code: string; createdAt: string; deliveredAt: string | null }) {
  const at = (iso: string) => formatDateTimeVN(iso).replace(' - ', ', ');
  return (
    <section className={`${SIDE_CARD} pt-[9.7px] pr-[17px] pb-6 pl-[12.4px]`}>
      <h2 className="flex items-center gap-[9px] pb-[7.7px] text-[17.2px] leading-[23px] font-bold text-[#0B4211]">
        <img src="/images/user/rv-file-text.svg" alt="" className="size-[27.6px]" />
        Thông tin đơn hàng
      </h2>
      <dl className="pl-[8.6px] text-[13px] leading-5">
        <div className="flex items-baseline justify-between border-t border-[#EFE9E2] pt-[11.2px] pb-[5.3px]">
          <dt className="text-[#4F5054]">Đơn hàng</dt>
          <dd className="font-semibold text-[#111]">#{code}</dd>
        </div>
        <div className="flex items-center justify-between border-t border-[#EFE9E2] pt-[2.5px] pb-[10px]">
          <dt className="text-[#4F5054]">Trạng thái</dt>
          <dd className="flex h-[31px] items-center gap-[6px] rounded-[15.5px] bg-[#EBF8C4] pr-[9.3px] pl-[10px] text-[12.7px] leading-[17px] font-semibold text-[#0C420C]">
            <img src="/images/user/rv-check-circle-filled.svg" alt="" className="size-[21.6px]" />
            Đã giao thành công
          </dd>
        </div>
        <div className="flex items-baseline justify-between border-t border-[#EFE9E2] pt-[8.1px] pb-[7.9px]">
          <dt className="text-[#4F5054]">Ngày đặt hàng</dt>
          <dd className="font-semibold text-[#111]">{at(createdAt)}</dd>
        </div>
        {deliveredAt && (
          <div className="flex items-baseline justify-between border-t border-[#EFE9E2] pt-2">
            <dt className="text-[#4F5054]">Ngày nhận hàng</dt>
            <dd className="font-semibold text-[#111]">{at(deliveredAt)}</dd>
          </div>
        )}
      </dl>
    </section>
  );
}

const TIPS = [
  'Bạn đang đánh giá các sản phẩm trong đơn hàng đã giao thành công.',
  'Mỗi sản phẩm được đánh giá riêng, gồm số sao và cảm nhận của bạn.',
  'Đánh giá của bạn sẽ giúp Nem Chua 36 cải thiện chất lượng sản phẩm và dịch vụ.',
];

export function OrderReviewView({
  orderCode,
  createdAt,
  deliveredAt,
  reviewerName,
  targets,
}: {
  orderCode: string;
  createdAt: string;
  deliveredAt: string | null;
  reviewerName: string;
  targets: ReviewTarget[];
}) {
  const router = useRouter();
  const open = targets.filter((t) => !t.review);
  const done = targets.filter((t) => t.review);
  const [drafts, setDrafts] = useState<Record<number, Draft>>({});
  const [errors, setErrors] = useState<Record<number, string>>({});
  const [message, setMessage] = useState('');
  const [pending, setPending] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const submittingRef = useRef(false);

  const draftOf = (productId: number): Draft => drafts[productId] ?? EMPTY_DRAFT;

  async function submit() {
    if (submittingRef.current) return;
    const nextErrors: Record<number, string> = {};
    const entries = open
      .map((target) => ({ target, draft: draftOf(target.productId) }))
      .filter(({ target, draft }) => {
        const touched = draft.tags.length > 0 || draft.comment.trim() !== '' || draft.photos.length > 0;
        if (!draft.rating && touched) nextErrors[target.productId] = 'Vui lòng chọn số sao để đánh giá sản phẩm này.';
        return draft.rating > 0;
      });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      setMessage('Vui lòng chọn số sao cho các sản phẩm được đánh dấu.');
      return;
    }
    if (entries.length === 0) {
      setMessage('Vui lòng chọn số sao cho ít nhất một sản phẩm.');
      return;
    }

    submittingRef.current = true;
    setPending(true);
    setMessage('');
    try {
      const result = await submitReviewsAction(
        orderCode,
        entries.map(({ target, draft }) => ({
          productId: target.productId,
          rating: draft.rating,
          tags: draft.tags,
          comment: draft.comment,
          images: draft.photos,
        }))
      );
      if (result.ok) {
        setDrafts({});
        setShowSuccess(true);
        router.refresh();
      } else {
        setErrors(result.productErrors ?? {});
        setMessage(result.message);
      }
    } catch {
      setMessage('Không gửi được đánh giá. Vui lòng kiểm tra kết nối mạng rồi thử lại.');
    } finally {
      submittingRef.current = false;
      setPending(false);
    }
  }

  return (
    <div className="bg-[#FAF3E9]">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-5 px-4 pb-16 md:px-8 xl:flex-row xl:items-start xl:pr-[67px] xl:pb-[104px] xl:pl-[81px]">
        <div className="flex min-w-0 flex-col xl:w-[932px] xl:shrink-0">
          {/* Figma: dải thông báo nằm đè lên phần dưới banner đầu trang. */}
          <div className="relative z-10 -mt-6 mb-2 flex items-center gap-4 rounded-[14px] border border-[#D8E8BF] bg-gradient-to-r from-[#F2F7E2] to-[#EAF3D3] py-4 pr-[15px] pl-5 drop-shadow-[0px_4px_8px_#9A6E4012] md:pl-[29.8px] xl:-mt-[117px] xl:mb-4 xl:h-[101px] xl:py-0">
            <img src="/images/user/rv-banner-check.svg" alt="" className="size-10 shrink-0 md:size-[52.8px]" />
            <span aria-hidden className="hidden h-[54px] w-[2px] shrink-0 rounded-[1px] bg-[#C9DCAE] md:block" />
            <div className="min-w-0 flex-1 md:pl-[3.7px]">
              <p className="text-base leading-[23px] font-bold text-[#0B3F10] md:text-[17.8px]">
                Đơn hàng đã được giao thành công!
              </p>
              <p className="mt-[3px] text-[13.3px] leading-[22px] text-[#3E433E]">
                Cảm ơn bạn đã tin tưởng Nem Chua 36. Bạn có thể đánh giá từng sản phẩm đã mua để chia sẻ trải nghiệm
                và giúp chúng tôi phục vụ bạn tốt hơn.
              </p>
            </div>
            <img src="/images/user/rv-parcel.webp" alt="" className="hidden h-[85px] w-[92px] shrink-0 object-contain sm:block" />
          </div>

          <div className="pt-[14.4px] pb-[11.9px] pl-[3px]">
            <h2 className="text-[19.2px] leading-[25px] font-bold text-[#0B4211] lg:h-[29.6px]">
              Đánh giá các sản phẩm trong đơn hàng
            </h2>
            <p className="text-[13.4px] leading-[18px] text-[#515255]">
              {open.length
                ? 'Vui lòng đánh giá riêng cho từng sản phẩm bạn đã mua.'
                : 'Bạn đã đánh giá tất cả sản phẩm trong đơn hàng này. Cảm ơn bạn!'}
            </p>
          </div>

          <div className="flex flex-col gap-[14px]">
            {open.map((target) => (
              <ReviewFormCard
                key={target.productId}
                target={target}
                draft={draftOf(target.productId)}
                error={errors[target.productId]}
                reviewerName={reviewerName}
                onChange={(update) => {
                  setDrafts((current) => ({
                    ...current,
                    [target.productId]: update(current[target.productId] ?? EMPTY_DRAFT),
                  }));
                  setErrors((current) => {
                    const next = { ...current };
                    delete next[target.productId];
                    return next;
                  });
                }}
              />
            ))}
            {done.map((target) => (
              <ReviewedCard key={target.productId} target={target} reviewerName={reviewerName} />
            ))}
            {targets.length === 0 && (
              <p className={`${CARD} px-6 py-10 text-center text-base text-[#3E433E]`}>
                Đơn hàng này không có sản phẩm nào để đánh giá.
              </p>
            )}
          </div>
        </div>

        <aside className="flex flex-col gap-[4.5px] pt-[0.5px] xl:w-[340px] xl:shrink-0">
          <OrderInfoCard code={orderCode} createdAt={createdAt} deliveredAt={deliveredAt} />
          <section className={`${SIDE_CARD} pt-[13px] pr-[6px] pb-[21px] pl-2`}>
            <div className="rounded-xl bg-gradient-to-b from-[#FEF5E0] to-[#FCF8EC] pt-[12.3px] pr-3 pb-[14.5px] pl-[14.1px]">
              <h2 className="flex items-center gap-2 pb-[10.9px] pl-[0.7px] text-[15px] leading-5 font-bold text-[#0E1A0E]">
                <img src="/images/user/rv-tips-star.svg" alt="" className="size-[26.4px]" />
                Một vài lưu ý khi đánh giá
              </h2>
              <ul className="flex flex-col gap-[9px]">
                {TIPS.map((tip) => (
                  <li key={tip} className="flex items-center gap-[11.5px] text-[12.6px] leading-[19.5px] text-[#43443F]">
                    <img src="/images/user/rv-tip-check.svg" alt="" className="size-[22.8px] shrink-0" />
                    {tip}
                  </li>
                ))}
              </ul>
            </div>
            <div className="pt-6 pr-1 pl-2">
              {message && (
                <p role="alert" className="mb-3 rounded-lg bg-[#FDE3DC] px-3 py-2 text-sm leading-5 text-[#D44300]">
                  {message}
                </p>
              )}
              <button
                type="button"
                onClick={submit}
                disabled={pending || open.length === 0}
                className="flex h-[42px] w-full items-center justify-center gap-[10px] rounded-[14px] bg-gradient-to-b from-[#1A6324] to-[#0F5218] text-[15px] leading-5 font-semibold text-white drop-shadow-[0px_4px_5px_#0F521840] hover:from-[#1E7029] hover:to-[#115C1B] disabled:opacity-60"
              >
                <img src="/images/user/rv-send.svg" alt="" className="size-[28.8px]" />
                {pending ? 'Đang gửi...' : open.length === 0 ? 'Đã đánh giá xong' : 'Gửi đánh giá'}
              </button>
            </div>
          </section>
        </aside>
      </div>
      {showSuccess && (
        <ReviewSuccessDialog orderHref={`/account/orders/${orderCode}`} onClose={() => setShowSuccess(false)} />
      )}
    </div>
  );
}
