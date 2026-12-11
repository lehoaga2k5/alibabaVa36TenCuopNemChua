'use server';

import { and, eq, like, or } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { db, users } from '@/db';
import { clearSession, createSession, hashPassword, verifyPassword } from '@/lib/auth';
import { getCurrentCustomer } from './session';

export interface AuthFormState {
  ok: boolean;
  message: string;
  fieldErrors?: Partial<Record<string, string>>;
}

const PHONE_PATTERN = /^0\d{9,10}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function readText(form: FormData, key: string, maxLength = 200): string {
  const value = form.get(key);
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : '';
}

/** Chuẩn hóa số điện thoại: bỏ khoảng trắng/dấu chấm, đổi +84 thành 0. */
function normalizePhone(raw: string): string {
  const digits = raw.replace(/[\s.\-()]/g, '');
  return digits.startsWith('+84') ? `0${digits.slice(3)}` : digits;
}

function isStrongPassword(password: string): boolean {
  return password.length >= 8 && /[^A-Za-z0-9]/.test(password);
}

/** Chỉ cho phép chuyển hướng trong nội bộ website. */
function safeNextPath(raw: string): string {
  return raw.startsWith('/') && !raw.startsWith('//') && !raw.startsWith('/admin') ? raw : '/';
}

async function nextCustomerCode(): Promise<string> {
  const rows = await db.select({ code: users.code }).from(users).where(like(users.code, 'KH%'));
  const maxNumber = rows.reduce((max, row) => {
    const n = Number(row.code.slice(2));
    return Number.isSafeInteger(n) && n > max ? n : max;
  }, 0);
  return `KH${String(maxNumber + 1).padStart(3, '0')}`;
}

export async function loginAction(
  _previous: AuthFormState | null,
  form: FormData
): Promise<AuthFormState> {
  const account = readText(form, 'account');
  const password = typeof form.get('password') === 'string' ? String(form.get('password')) : '';
  const nextPath = safeNextPath(readText(form, 'next'));

  const fieldErrors: AuthFormState['fieldErrors'] = {};
  if (!account) fieldErrors.account = 'Vui lòng nhập số điện thoại.';
  if (!password) fieldErrors.password = 'Vui lòng nhập mật khẩu.';
  if (Object.keys(fieldErrors).length) {
    return { ok: false, message: '', fieldErrors };
  }

  // Theo Figma khách đăng nhập bằng số điện thoại; vẫn chấp nhận email cho các tài khoản mẫu.
  const loginByEmail = account.includes('@');
  const accountValue = loginByEmail ? account.toLowerCase() : normalizePhone(account);
  const [user] = await db
    .select()
    .from(users)
    .where(
      and(
        eq(users.role, 'customer'),
        loginByEmail ? eq(users.email, accountValue) : eq(users.phone, accountValue)
      )
    )
    .limit(1);

  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    return { ok: false, message: 'Số điện thoại hoặc mật khẩu không đúng.' };
  }

  await createSession({
    userId: user.id,
    email: user.email,
    fullName: user.fullName,
    role: 'customer',
  });
  revalidatePath('/', 'layout');
  redirect(nextPath);
}

export async function registerAction(
  _previous: AuthFormState | null,
  form: FormData
): Promise<AuthFormState> {
  const fullName = readText(form, 'fullName', 100);
  const phone = normalizePhone(readText(form, 'phone', 20));
  const email = readText(form, 'email', 120).toLowerCase();
  const password = typeof form.get('password') === 'string' ? String(form.get('password')) : '';
  const confirmPassword =
    typeof form.get('confirmPassword') === 'string' ? String(form.get('confirmPassword')) : '';
  const acceptedTerms = form.get('acceptTerms') === 'on';
  const nextPath = safeNextPath(readText(form, 'next'));

  const fieldErrors: AuthFormState['fieldErrors'] = {};
  if (fullName.length < 2) fieldErrors.fullName = 'Vui lòng nhập họ và tên.';
  if (!PHONE_PATTERN.test(phone)) fieldErrors.phone = 'Số điện thoại gồm 10–11 chữ số, bắt đầu bằng 0.';
  if (!EMAIL_PATTERN.test(email)) fieldErrors.email = 'Email chưa đúng định dạng.';
  if (!isStrongPassword(password)) {
    fieldErrors.password = 'Mật khẩu có 8 kí tự và có kí tự đặc biệt';
  }
  if (confirmPassword !== password) fieldErrors.confirmPassword = 'Mật khẩu xác nhận không khớp.';
  if (!acceptedTerms) {
    fieldErrors.acceptTerms = 'Vui lòng đồng ý với Điều khoản sử dụng và Chính sách bảo mật.';
  }
  if (Object.keys(fieldErrors).length) {
    return { ok: false, message: '', fieldErrors };
  }

  const [existing] = await db
    .select({ email: users.email, phone: users.phone })
    .from(users)
    .where(or(eq(users.email, email), eq(users.phone, phone)))
    .limit(1);
  if (existing) {
    return {
      ok: false,
      message: '',
      fieldErrors:
        existing.phone === phone
          ? { phone: 'Số điện thoại này đã được đăng ký.' }
          : { email: 'Email này đã được đăng ký.' },
    };
  }

  const passwordHash = await hashPassword(password);
  let createdId: number | null = null;
  // Mã khách hàng KHxxx là duy nhất; thử lại nếu hai người đăng ký cùng lúc.
  for (let attempt = 0; attempt < 3 && createdId === null; attempt++) {
    try {
      const [created] = await db
        .insert(users)
        .values({
          code: await nextCustomerCode(),
          fullName,
          email,
          phone,
          passwordHash,
          address: '',
          role: 'customer',
          tier: 'new',
          createdAt: new Date().toISOString(),
        })
        .returning({ id: users.id });
      createdId = created.id;
    } catch (error) {
      if (!(error instanceof Error) || !error.message.includes('UNIQUE')) throw error;
    }
  }
  if (createdId === null) {
    return { ok: false, message: 'Không thể tạo tài khoản lúc này, vui lòng thử lại.' };
  }

  await createSession({ userId: createdId, email, fullName, role: 'customer' });
  revalidatePath('/', 'layout');
  redirect(nextPath);
}

export async function logoutAction(): Promise<void> {
  await clearSession();
  revalidatePath('/', 'layout');
  redirect('/');
}

export async function updateProfileAction(
  _previous: AuthFormState | null,
  form: FormData
): Promise<AuthFormState> {
  const customer = await getCurrentCustomer();
  if (!customer) return { ok: false, message: 'Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.' };

  const fullName = readText(form, 'fullName', 100);
  const phone = normalizePhone(readText(form, 'phone', 20));
  const address = readText(form, 'address', 300);

  const fieldErrors: AuthFormState['fieldErrors'] = {};
  if (fullName.length < 2) fieldErrors.fullName = 'Vui lòng nhập họ và tên.';
  if (!PHONE_PATTERN.test(phone)) fieldErrors.phone = 'Số điện thoại gồm 10–11 chữ số, bắt đầu bằng 0.';
  if (Object.keys(fieldErrors).length) return { ok: false, message: '', fieldErrors };

  if (phone !== customer.phone) {
    const [taken] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.phone, phone))
      .limit(1);
    if (taken) return { ok: false, message: '', fieldErrors: { phone: 'Số điện thoại này đã được sử dụng.' } };
  }

  await db.update(users).set({ fullName, phone, address }).where(eq(users.id, customer.id));
  await createSession({ userId: customer.id, email: customer.email, fullName, role: 'customer' });
  revalidatePath('/', 'layout');
  return { ok: true, message: 'Đã lưu thông tin tài khoản.' };
}

export async function changePasswordAction(
  _previous: AuthFormState | null,
  form: FormData
): Promise<AuthFormState> {
  const customer = await getCurrentCustomer();
  if (!customer) return { ok: false, message: 'Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.' };

  const currentPassword = String(form.get('currentPassword') ?? '');
  const newPassword = String(form.get('newPassword') ?? '');
  const confirmPassword = String(form.get('confirmPassword') ?? '');

  const [user] = await db
    .select({ passwordHash: users.passwordHash })
    .from(users)
    .where(eq(users.id, customer.id))
    .limit(1);
  if (!user || !(await verifyPassword(currentPassword, user.passwordHash))) {
    return { ok: false, message: '', fieldErrors: { currentPassword: 'Mật khẩu hiện tại không đúng.' } };
  }
  if (!isStrongPassword(newPassword)) {
    return { ok: false, message: '', fieldErrors: { newPassword: 'Mật khẩu có 8 kí tự và có kí tự đặc biệt' } };
  }
  if (newPassword !== confirmPassword) {
    return { ok: false, message: '', fieldErrors: { confirmPassword: 'Mật khẩu xác nhận không khớp.' } };
  }

  await db
    .update(users)
    .set({ passwordHash: await hashPassword(newPassword) })
    .where(eq(users.id, customer.id));
  return { ok: true, message: 'Đã đổi mật khẩu.' };
}
