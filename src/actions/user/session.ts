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

/**
 * Khách hàng đang đăng nhập ở Storefront (dùng chung cookie phiên của `src/lib/auth.ts`).
 * Phiên của tài khoản Admin không được coi là khách hàng.
 */
export async function getCurrentCustomer(): Promise<CurrentCustomer | null> {
  const session = await getSession();
  if (!session || session.role !== 'customer') return null;

  const [user] = await db
    .select({
      id: users.id,
      code: users.code,
      fullName: users.fullName,
      email: users.email,
      phone: users.phone,
      address: users.address,
    })
    .from(users)
    .where(and(eq(users.id, session.userId), eq(users.role, 'customer')))
    .limit(1);

  return user ? { ...user, address: user.address ?? '' } : null;
}
