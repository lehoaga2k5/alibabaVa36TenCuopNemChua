'use client';

import { useActionState, type ReactNode } from 'react';

export function CatalogForm({ action, title, children }: {
  action: (previous: string, form: FormData) => Promise<string>;
  title: string;
  children: ReactNode;
}) {
  const [message, submit, pending] = useActionState(action, '');
  return (
    <form action={submit} className="grid gap-4 rounded-xl border border-line bg-white p-5 sm:grid-cols-2 lg:grid-cols-3">
      <h2 className="col-span-full text-lg font-semibold">{title}</h2>
      {children}
      <div className="col-span-full flex items-center gap-4">
        <button className="rounded-lg bg-primary px-4 py-2 text-white disabled:opacity-50" disabled={pending}>
          {pending ? 'Đang lưu…' : title}
        </button>
        <p role="status">{message}</p>
      </div>
    </form>
  );
}
