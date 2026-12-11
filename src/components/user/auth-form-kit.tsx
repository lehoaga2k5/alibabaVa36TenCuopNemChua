'use client';

/**
 * Bộ phận dùng chung cho các form Đăng nhập / Đăng ký / Thông tin tài khoản.
 * Ô nhập theo component "Input filed" của Figma: nhãn 12px đậm, ô cao 40px, viền #D9D9D9,
 * khi lỗi viền và chữ báo lỗi màu #D44300.
 */

import { startTransition, useActionState, useState, type FormEvent, type InputHTMLAttributes } from 'react';
import type { AuthFormState } from '@/actions/user/auth';

type FormAction = (previous: AuthFormState | null, form: FormData) => Promise<AuthFormState>;

const NO_EDITS: ReadonlySet<string> = new Set();

/**
 * Gửi form bằng Server Action mà không để React tự xóa các ô đã nhập khi có lỗi.
 * Lỗi của một ô sẽ ẩn ngay khi người dùng sửa ô đó.
 */
export function useAuthForm(action: FormAction) {
  const [state, dispatch, pending] = useActionState(action, null);
  // Các ô đã sửa kể từ kết quả gần nhất; có kết quả mới thì danh sách tự làm mới.
  const [edits, setEdits] = useState<{ result: AuthFormState | null; names: ReadonlySet<string> }>({
    result: null,
    names: new Set(),
  });
  const editedNames = edits.result === state ? edits.names : NO_EDITS;

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return; // chống bấm gửi nhiều lần
    const data = new FormData(event.currentTarget);
    startTransition(() => dispatch(data));
  }

  function onInput(event: FormEvent<HTMLFormElement>) {
    const target = event.target;
    if (!(target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement)) return;
    const name = target.name;
    if (editedNames.has(name)) return;
    setEdits({ result: state, names: new Set(editedNames).add(name) });
  }

  const errorFor = (name: string): string | undefined =>
    editedNames.has(name) ? undefined : state?.fieldErrors?.[name];

  return { state, pending, onSubmit, onInput, errorFor };
}

type FieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'className' | 'name'> & {
  label: string;
  name: string;
  error?: string;
  /** Ô mật khẩu có nút con mắt để hiện/ẩn. */
  revealable?: boolean;
  hint?: string;
};

export function AuthField({ label, name, error, revealable, hint, type = 'text', required, ...input }: FieldProps) {
  const [visible, setVisible] = useState(false);
  const id = `field-${name}`;
  const messageId = `${id}-message`;
  const message = error ?? hint;

  return (
    <div className="flex w-full min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="text-xs leading-4 font-semibold tracking-[0.06px] text-ink">
        {label} {required && <span className="text-[#FF0505]">*</span>}
      </label>
      <div
        className={`flex h-10 items-center gap-2 rounded-lg border bg-white px-3 focus-within:border-primary-focus focus-within:ring-2 focus-within:ring-primary-focus/20 ${
          error ? 'border-[#D44300]' : 'border-line'
        }`}
      >
        <input
          id={id}
          name={name}
          type={revealable ? (visible ? 'text' : 'password') : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? messageId : undefined}
          aria-required={required || undefined}
          className="min-w-0 flex-1 bg-transparent text-sm leading-5 tracking-[0.07px] text-ink placeholder:text-[#BFBFBF] outline-none disabled:text-muted"
          {...input}
        />
        {revealable && (
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
            aria-pressed={visible}
            className="grid size-6 shrink-0 place-items-center rounded focus-visible:outline-2 focus-visible:outline-primary"
          >
            {visible ? (
              <img src="/images/user/icon-eye-off.svg" alt="" className="size-6" />
            ) : (
              <img src="/images/user/icon-eye.svg" alt="" className="h-4 w-[21.2px]" />
            )}
          </button>
        )}
      </div>
      {message && (
        <p
          id={messageId}
          className={`text-xs leading-4 tracking-[0.06px] ${error ? 'text-[#D44300]' : 'text-muted'}`}
        >
          {message}
        </p>
      )}
    </div>
  );
}

/** Thông báo chung của form (lỗi đăng nhập, lưu thành công...). */
export function FormMessage({ state }: { state: AuthFormState | null }) {
  if (!state?.message) return null;
  return (
    <p
      role={state.ok ? 'status' : 'alert'}
      className={`w-full rounded-lg px-3 py-2 text-sm leading-5 ${
        state.ok ? 'bg-success-soft text-primary' : 'bg-[#FDE3DC] text-[#D44300]'
      }`}
    >
      {state.message}
    </p>
  );
}
