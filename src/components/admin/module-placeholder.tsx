import Link from 'next/link';
import { ExternalLink } from 'lucide-react';

interface AdminModulePlaceholderProps {
  title: string;
  route: string;
  figmaNodes: { label: string; url: string }[];
  summary: string;
  dbTables: string[];
}

export function AdminModulePlaceholder({
  title,
  route,
  figmaNodes,
  summary,
  dbTables,
}: AdminModulePlaceholderProps) {
  return (
    <div className="space-y-6">
      <div>
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-primary-soft/50 text-primary">
          🛠️ Phân hệ ADMIN (Thành viên A phụ trách) · Route: {route}
        </span>
        <h1 className="text-3xl font-bold text-ink mt-3">{title}</h1>
      </div>

      <div className="bg-white rounded-2xl border border-line p-7 space-y-5">
        <p className="text-ink-secondary leading-relaxed">{summary}</p>

        <div className="p-4 rounded-xl bg-surface/70 border border-line text-sm space-y-2">
          <div>
            <strong>Bảng SQLite liên quan (`src/db/schema.ts`):</strong>{' '}
            {dbTables.map((t) => (
              <code key={t} className="mr-2 px-2 py-0.5 rounded bg-white border border-line text-xs">
                {t}
              </code>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          {figmaNodes.map((node) => (
            <a
              key={node.url}
              href={node.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary-hover"
            >
              <span>Figma: {node.label}</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          ))}
          <Link
            href="/admin"
            className="inline-flex items-center px-4 py-2.5 rounded-xl border border-line text-sm font-medium hover:bg-surface"
          >
            ← Về Tổng quan Admin
          </Link>
        </div>
      </div>
    </div>
  );
}
