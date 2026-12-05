import Link from 'next/link';
import { ExternalLink } from 'lucide-react';

interface UserModulePlaceholderProps {
  title: string;
  route: string;
  figmaNode: string;
  figmaUrl: string;
  summary: string;
  dbTables: string[];
}

export function UserModulePlaceholder({
  title,
  route,
  figmaNode,
  figmaUrl,
  summary,
  dbTables,
}: UserModulePlaceholderProps) {
  return (
    <div className="max-w-4xl mx-auto px-6 py-14">
      <div className="bg-white rounded-3xl border border-line/80 p-8 shadow-xs">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-primary-soft/50 text-primary">
          👤 Phân hệ USER (Thành viên B phụ trách) · Route: {route}
        </div>
        <h1 className="text-3xl font-bold text-ink mt-4">{title}</h1>
        <p className="text-ink-secondary mt-2 leading-relaxed">{summary}</p>

        <div className="mt-6 p-4 rounded-2xl bg-cream border border-secondary-soft/40 text-sm space-y-2">
          <div>
            <strong>Figma Node chuẩn:</strong> <code>{figmaNode}</code>
          </div>
          <div>
            <strong>Bảng SQLite liên quan (`src/db/schema.ts`):</strong>{' '}
            {dbTables.map((t) => (
              <code key={t} className="mr-2 px-2 py-0.5 rounded bg-white border border-line text-xs">
                {t}
              </code>
            ))}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href={figmaUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-white text-sm font-semibold hover:bg-primary-hover"
          >
            <span>Mở thiết kế Figma ({figmaNode})</span>
            <ExternalLink className="w-4 h-4" />
          </a>
          <Link
            href="/"
            className="inline-flex items-center px-5 py-2.5 rounded-full border border-line text-sm font-medium hover:bg-surface"
          >
            ← Về Trang chủ
          </Link>
        </div>
      </div>
    </div>
  );
}
