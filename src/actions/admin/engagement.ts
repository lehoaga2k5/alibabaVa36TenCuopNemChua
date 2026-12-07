'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { eq } from 'drizzle-orm';
import { chatMessages, db, reviews, users } from '@/db';
import { clearSession, getSession } from '@/lib/auth';

export interface EngagementActionResult {
  ok: boolean;
  message: string;
}

class EngagementValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'EngagementValidationError';
  }
}

async function assertAdminSession(): Promise<void> {
  const session = await getSession();
  if (!session || session.role !== 'admin') {
    throw new EngagementValidationError('Bạn không có quyền quản trị.');
  }
}

export async function adminLogoutAction(): Promise<void> {
  await clearSession();
  redirect('/admin/login');
}

export async function replyReviewAction(
  _prev: EngagementActionResult | null,
  form: FormData
): Promise<EngagementActionResult> {
  try {
    await assertAdminSession();
    const reviewId = Number(form.get('reviewId'));
    if (!Number.isSafeInteger(reviewId) || reviewId <= 0) {
      throw new EngagementValidationError('Mã đánh giá không hợp lệ.');
    }

    const rawReply = form.get('adminReply');
    const adminReply = typeof rawReply === 'string' ? rawReply.trim() : '';
    if (!adminReply) {
      throw new EngagementValidationError('Vui lòng nhập nội dung phản hồi khách hàng.');
    }
    if (adminReply.length > 500) {
      throw new EngagementValidationError('Nội dung phản hồi tối đa 500 ký tự.');
    }

    const isFeaturedHome = form.get('isFeaturedHome') === 'on';

    const updated = await db
      .update(reviews)
      .set({
        adminReply,
        status: 'replied',
        isFeaturedHome,
      })
      .where(eq(reviews.id, reviewId))
      .returning({ id: reviews.id });

    if (updated.length === 0) {
      throw new EngagementValidationError('Không tìm thấy đánh giá cần phản hồi.');
    }

    revalidatePath('/admin/reviews');
    revalidatePath('/admin');
    revalidatePath('/');
    return { ok: true, message: 'Đã gửi phản hồi đánh giá thành công.' };
  } catch (err) {
    if (err instanceof EngagementValidationError) {
      return { ok: false, message: err.message };
    }
    return { ok: false, message: 'Lỗi hệ thống khi phản hồi đánh giá.' };
  }
}

export async function replyChatAction(
  _prev: EngagementActionResult | null,
  form: FormData
): Promise<EngagementActionResult> {
  try {
    await assertAdminSession();
    const sessionId = String(form.get('sessionId') ?? '').trim();
    const content = String(form.get('content') ?? '').trim();
    const rawUserId = form.get('userId');
    const userId =
      typeof rawUserId === 'string' && /^\d+$/.test(rawUserId) ? Number(rawUserId) : null;
    const relatedOrderCode = String(form.get('relatedOrderCode') ?? '').trim() || null;

    if (!sessionId) {
      throw new EngagementValidationError('Thiếu mã phiên chat.');
    }
    if (!content) {
      throw new EngagementValidationError('Vui lòng nhập nội dung tin nhắn.');
    }
    if (content.length > 600) {
      throw new EngagementValidationError('Tin nhắn tối đa 600 ký tự.');
    }

    await db.insert(chatMessages).values({
      sessionId,
      userId,
      senderRole: 'shop',
      content,
      relatedOrderCode,
      createdAt: new Date().toISOString(),
    });

    revalidatePath('/admin/chat');
    revalidatePath('/admin');
    revalidatePath('/chat');
    return { ok: true, message: 'Đã gửi tin nhắn trả lời khách hàng.' };
  } catch (err) {
    if (err instanceof EngagementValidationError) {
      return { ok: false, message: err.message };
    }
    return { ok: false, message: 'Lỗi khi gửi tin nhắn chat.' };
  }
}

export async function updateCustomerTierAction(
  _prev: EngagementActionResult | null,
  form: FormData
): Promise<EngagementActionResult> {
  try {
    await assertAdminSession();
    const userId = Number(form.get('userId'));
    const tier = String(form.get('tier') ?? '').trim();

    if (!Number.isSafeInteger(userId) || userId <= 0) {
      throw new EngagementValidationError('Mã khách hàng không hợp lệ.');
    }
    if (tier !== 'new' && tier !== 'loyal' && tier !== 'vip') {
      throw new EngagementValidationError('Nhóm khách hàng không hợp lệ.');
    }

    const updated = await db
      .update(users)
      .set({ tier })
      .where(eq(users.id, userId))
      .returning({ code: users.code });

    if (updated.length === 0) {
      throw new EngagementValidationError('Không tìm thấy khách hàng.');
    }

    revalidatePath('/admin/customers');
    revalidatePath(`/admin/customers/${updated[0].code}`);
    revalidatePath('/admin');
    return { ok: true, message: 'Đã cập nhật nhóm khách hàng.' };
  } catch (err) {
    if (err instanceof EngagementValidationError) {
      return { ok: false, message: err.message };
    }
    return { ok: false, message: 'Lỗi khi cập nhật nhóm khách hàng.' };
  }
}
