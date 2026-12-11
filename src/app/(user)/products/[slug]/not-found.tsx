import Link from 'next/link';
import { CONTAINER } from '@/components/user/format';

export default function ProductNotFound() {
  return (
    <div className={`${CONTAINER} py-24 text-center`}>
      <h1 className="text-3xl font-bold text-primary">Không tìm thấy sản phẩm</h1>
      <p className="mt-2 text-base text-ink-secondary">
        Sản phẩm có thể đã ngừng bán hoặc đường dẫn chưa đúng.
      </p>
      <Link
        href="/products"
        className="inline-flex mt-6 h-12 items-center rounded-3xl bg-primary px-8 text-base font-semibold text-white hover:bg-primary-hover"
      >
        Xem sản phẩm đang bán
      </Link>
    </div>
  );
}
