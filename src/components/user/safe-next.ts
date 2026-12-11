/**
 * Đường dẫn quay lại sau khi đăng nhập/đăng ký (?next=...).
 * Chỉ cho phép đường dẫn nội bộ của Storefront để tránh bị lợi dụng chuyển hướng sang trang lạ.
 */
export function safeNextPath(raw: string | null | undefined): string {
  const value = (raw ?? '').trim();
  if (!value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) return '/';
  if (value === '/admin' || value.startsWith('/admin/') || value.startsWith('/api/')) return '/';
  return value.slice(0, 300);
}

/** Đường dẫn tới trang đăng nhập, kèm trang cần quay lại. */
export function loginHref(nextPath: string): string {
  return nextPath === '/' ? '/login' : `/login?next=${encodeURIComponent(nextPath)}`;
}
