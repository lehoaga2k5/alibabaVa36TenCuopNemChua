import { and, eq } from 'drizzle-orm';
import { db, users } from '@/db';
import { getSession } from '@/lib/auth';

export interface CurrentCustomer {
  id: number;
  code: string;
  fullName: string;
  email: string;
  phone: string;
  address: string;
}

export async function getCurrentAccount() {
  const session = await getSession();
  if (!session) return null;

  const [user] = await db
    .select({
      id: users.id,
      role: users.role,
      code: users.code,
      fullName: users.fullName,
      email: users.email,
      phone: users.phone,
      address: users.address,
    })
    .from(users)
    .where(and(eq(users.id, session.userId), eq(users.role, session.role)))
    .limit(1);

  return user ? { ...user, address: user.address ?? '' } : null;
}

/** Chỉ dùng tài khoản khách cho hồ sơ, đơn hàng, đánh giá và chat. */
export async function getCurrentCustomer(): Promise<CurrentCustomer | null> {
  const account = await getCurrentAccount();
  return account?.role === 'customer' ? account : null;
}
