'use server';

import { redirect } from 'next/navigation';
import { eq } from 'drizzle-orm';
import { db, users } from '@/db';
import { verifyPassword, createSession } from '@/lib/auth';

const INVALID_LOGIN_MESSAGE = 'Email hoặc mật khẩu không hợp lệ.';

export async function adminLogin(
  previousState: string,
  formData: FormData
): Promise<string> {
  const rawEmail = formData.get('email');
  const rawPassword = formData.get('password');

  const email = typeof rawEmail === 'string' ? rawEmail.trim().toLowerCase() : '';
  const password = typeof rawPassword === 'string' ? rawPassword : '';

  if (!email || !password) {
    return INVALID_LOGIN_MESSAGE;
  }

  const [user] = await db
    .select({
      id: users.id,
      email: users.email,
      fullName: users.fullName,
      role: users.role,
      passwordHash: users.passwordHash,
    })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (!user || user.role !== 'admin' || !user.passwordHash) {
    return INVALID_LOGIN_MESSAGE;
  }

  const isValid = await verifyPassword(password, user.passwordHash);
  if (!isValid) {
    return INVALID_LOGIN_MESSAGE;
  }

  await createSession({
    userId: user.id,
    email: user.email,
    fullName: user.fullName,
    role: 'admin',
  });

  redirect('/admin');
}
