/**
 * 🛠️ THÀNH VIÊN A — ĐĂNG NHẬP QUẢN TRỊ VIÊN
 * Figma Node: 841:12962 (ADMIN_ĐẰNG NHẬP)
 */
import Link from 'next/link';

export default function AdminLoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-surface p-6">
      <div className="w-full max-w-md bg-white rounded-3xl border border-line p-8 shadow-xs space-y-5">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full bg-primary text-white font-bold text-lg flex items-center justify-center mx-auto">
            36
          </div>
          <h1 className="text-2xl font-bold text-ink mt-3">Quản trị Nem Chua 36</h1>
          <p className="text-sm text-muted mt-1">
            Figma Node: 841:12962 · Tài khoản mẫu: <code>admin@nemchua36.vn</code> /{' '}
            <code>123456</code>
          </p>
        </div>

        <div className="p-4 rounded-xl bg-surface/80 text-xs text-ink-secondary leading-relaxed">
          🛠️ <strong>Thành viên A:</strong> Hoàn thiện form đăng nhập Admin gọi Server Action kiểm
          tra bảng <code>users</code> (<code>role = &apos;admin&apos;</code>) và tạo session bằng{' '}
          <code>createSession</code>.
        </div>

        <Link
          href="/admin"
          className="block w-full text-center py-3 rounded-xl bg-primary text-white font-semibold hover:bg-primary-hover"
        >
          Vào thẳng Dashboard (Chế độ phát triển) →
        </Link>
      </div>
    </div>
  );
}
