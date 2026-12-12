/** Hiện ngay khi chuyển trang trong lúc chờ nội dung trang mới (thanh điều hướng vẫn giữ nguyên). */
export default function UserLoading() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center" role="status" aria-live="polite">
      <span className="flex items-center gap-3 text-base text-muted">
        <span aria-hidden className="size-6 animate-spin rounded-full border-[3px] border-primary border-t-transparent" />
        Đang tải...
      </span>
    </div>
  );
}
