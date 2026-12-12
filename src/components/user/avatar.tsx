/**
 * Ảnh đại diện tròn của khách hàng (cột nguoi_dung.anh_dai_dien).
 * Chưa có ảnh thì hiện chữ cái đầu của tên trên nền màu; cùng một tên luôn ra cùng một màu.
 */

const PALETTE = ['#1A5221', '#9B642D', '#2E6E8E', '#A3472A', '#6B4E9B', '#3F7A4A', '#B07A12', '#8A3E5C'];

function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const picked = words.length > 1 ? words.slice(-2) : words;
  return picked.map((w) => w.charAt(0)).join('').toLocaleUpperCase('vi') || '?';
}

function colorFor(name: string): string {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return PALETTE[hash % PALETTE.length];
}

export function Avatar({ name, src, size, className = '' }: { name: string; src?: string | null; size: number; className?: string }) {
  if (src) {
    return (
      <img
        src={src}
        alt=""
        width={size}
        height={size}
        style={{ width: size, height: size }}
        className={`shrink-0 rounded-full object-cover bg-surface ${className}`}
      />
    );
  }
  return (
    <span
      aria-hidden
      style={{ width: size, height: size, backgroundColor: colorFor(name), fontSize: Math.round(size * 0.38) }}
      className={`grid shrink-0 place-items-center rounded-full font-bold text-white ${className}`}
    >
      {initials(name)}
    </span>
  );
}
