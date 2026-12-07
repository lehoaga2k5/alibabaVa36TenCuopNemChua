'use server';

import { revalidatePath } from 'next/cache';
import { eq } from 'drizzle-orm';
import { comboItems, combos, db, products, promotions, vouchers } from '@/db';
import { getSession } from '@/lib/auth';

export interface PromoActionResult {
  ok: boolean;
  message: string;
}

class PromoValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PromoValidationError';
  }
}

async function assertAdminSession(): Promise<void> {
  const session = await getSession();
  if (!session || session.role !== 'admin') {
    throw new PromoValidationError('Bạn không có quyền quản trị để thực hiện thao tác này.');
  }
}

function readText(form: FormData, key: string, label: string, maxLen = 200): string {
  const raw = form.get(key);
  const val = typeof raw === 'string' ? raw.trim() : '';
  if (!val) throw new PromoValidationError(`Vui lòng nhập ${label}.`);
  if (val.length > maxLen) {
    throw new PromoValidationError(`${label} không được vượt quá ${maxLen} ký tự.`);
  }
  return val;
}

function readPositiveInt(form: FormData, key: string, label: string): number {
  const raw = readText(form, key, label, 20);
  if (!/^\d+$/.test(raw)) {
    throw new PromoValidationError(`${label} phải là số nguyên dương.`);
  }
  const n = Number(raw);
  if (!Number.isSafeInteger(n) || n <= 0) {
    throw new PromoValidationError(`${label} phải lớn hơn 0.`);
  }
  return n;
}

function readNonNegativeInt(form: FormData, key: string, label: string): number {
  const raw = form.get(key);
  const s = typeof raw === 'string' ? raw.trim() : '0';
  if (!/^\d+$/.test(s)) {
    throw new PromoValidationError(`${label} phải là số nguyên không âm.`);
  }
  const n = Number(s);
  if (!Number.isSafeInteger(n) || n < 0) {
    throw new PromoValidationError(`${label} không hợp lệ.`);
  }
  return n;
}

function readIsoDate(form: FormData, key: string, label: string): string {
  const raw = readText(form, key, label, 10);
  const ts = Date.parse(raw);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw) || !Number.isFinite(ts)) {
    throw new PromoValidationError(`${label} không đúng định dạng ngày.`);
  }
  return raw;
}

function toSlug(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

function computeDateStatus(startDate: string, endDate: string): 'active' | 'upcoming' | 'expired' {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(
    new Date()
  );
  if (endDate < today) return 'expired';
  if (startDate > today) return 'upcoming';
  return 'active';
}

function revalidatePromoPaths(): void {
  revalidatePath('/admin/promotions');
  revalidatePath('/admin');
  revalidatePath('/');
  revalidatePath('/combos');
  revalidatePath('/checkout');
}

function toErrorResult(err: unknown, dupMsg: string): PromoActionResult {
  if (err instanceof PromoValidationError) {
    return { ok: false, message: err.message };
  }
  for (let cause = err; cause instanceof Error; cause = cause.cause) {
    if (/unique constraint/i.test(cause.message)) {
      return { ok: false, message: dupMsg };
    }
  }
  console.error('Admin promo error:', err);
  return { ok: false, message: 'Đã xảy ra lỗi hệ thống.' };
}

// 1. Tạo Mã giảm giá (Voucher)
export async function createVoucherAction(
  _prev: PromoActionResult | null,
  form: FormData
): Promise<PromoActionResult> {
  try {
    await assertAdminSession();
    const code = readText(form, 'code', 'Mã voucher', 40).toUpperCase();
    if (!/^[A-Z0-9_-]{3,40}$/.test(code)) {
      throw new PromoValidationError('Mã voucher chỉ gồm chữ hoa, số, gạch ngang hoặc gạch dưới.');
    }
    const discountTypeRaw = readText(form, 'discountType', 'Loại giảm giá', 20);
    if (discountTypeRaw !== 'fixed' && discountTypeRaw !== 'percent') {
      throw new PromoValidationError('Loại giảm giá không hợp lệ.');
    }
    const discountValue = readPositiveInt(form, 'discountValue', 'Mức giảm');
    if (discountTypeRaw === 'percent' && discountValue > 100) {
      throw new PromoValidationError('Mức giảm theo phần trăm tối đa 100%.');
    }
    const minOrderValue = readNonNegativeInt(form, 'minOrderValue', 'Đơn tối thiểu');
    const usageLimit = readPositiveInt(form, 'usageLimit', 'Giới hạn lượt dùng');
    const startDate = readIsoDate(form, 'startDate', 'Ngày bắt đầu');
    const endDate = readIsoDate(form, 'endDate', 'Ngày kết thúc');

    if (endDate < startDate) {
      throw new PromoValidationError('Ngày kết thúc phải sau hoặc bằng ngày bắt đầu.');
    }

    const status = computeDateStatus(startDate, endDate);

    await db.insert(vouchers).values({
      code,
      discountType: discountTypeRaw,
      discountValue,
      minOrderValue,
      startDate,
      endDate,
      usageLimit,
      usedCount: 0,
      status,
    });

    revalidatePromoPaths();
    return { ok: true, message: `Đã tạo mã giảm giá ${code} thành công.` };
  } catch (err) {
    return toErrorResult(err, 'Mã giảm giá này đã tồn tại trong hệ thống.');
  }
}

export async function deleteVoucherAction(
  _prev: PromoActionResult | null,
  form: FormData
): Promise<PromoActionResult> {
  try {
    await assertAdminSession();
    const id = readPositiveInt(form, 'id', 'ID voucher');
    await db.delete(vouchers).where(eq(vouchers.id, id));
    revalidatePromoPaths();
    return { ok: true, message: 'Đã xóa mã giảm giá.' };
  } catch (err) {
    return toErrorResult(err, 'Không thể xóa mã giảm giá.');
  }
}

export async function updateVoucherAction(
  _prev: PromoActionResult | null,
  form: FormData
): Promise<PromoActionResult> {
  try {
    await assertAdminSession();
    const id = readPositiveInt(form, 'id', 'ID voucher');
    const discountTypeRaw = readText(form, 'discountType', 'Loại giảm giá', 20);
    if (discountTypeRaw !== 'fixed' && discountTypeRaw !== 'percent') {
      throw new PromoValidationError('Loại giảm giá không hợp lệ.');
    }
    const discountValue = readPositiveInt(form, 'discountValue', 'Mức giảm');
    if (discountTypeRaw === 'percent' && discountValue > 100) {
      throw new PromoValidationError('Mức giảm phần trăm tối đa 100%.');
    }
    const minOrderValue = readNonNegativeInt(form, 'minOrderValue', 'Đơn tối thiểu');
    const usageLimit = readPositiveInt(form, 'usageLimit', 'Giới hạn lượt dùng');
    const startDate = readIsoDate(form, 'startDate', 'Ngày bắt đầu');
    const endDate = readIsoDate(form, 'endDate', 'Ngày kết thúc');
    if (endDate < startDate) {
      throw new PromoValidationError('Ngày kết thúc phải sau ngày bắt đầu.');
    }

    await db
      .update(vouchers)
      .set({
        discountType: discountTypeRaw,
        discountValue,
        minOrderValue,
        usageLimit,
        startDate,
        endDate,
        status: computeDateStatus(startDate, endDate),
      })
      .where(eq(vouchers.id, id));

    revalidatePromoPaths();
    return { ok: true, message: 'Đã cập nhật mã giảm giá thành công.' };
  } catch (err) {
    return toErrorResult(err, 'Không thể cập nhật mã giảm giá.');
  }
}

// 2. Tạo Chương trình khuyến mãi (Mua X tặng Y / Ưu đãi đơn)
export async function createPromotionAction(
  _prev: PromoActionResult | null,
  form: FormData
): Promise<PromoActionResult> {
  try {
    await assertAdminSession();
    const name = readText(form, 'name', 'Tên chương trình', 140);
    const description = readText(form, 'description', 'Mô tả chương trình', 400);
    const promoTypeRaw = readText(form, 'promoType', 'Loại ưu đãi', 30);
    if (
      promoTypeRaw !== 'buy_x_get_y' &&
      promoTypeRaw !== 'order_discount' &&
      promoTypeRaw !== 'product_discount'
    ) {
      throw new PromoValidationError('Loại chương trình khuyến mãi không hợp lệ.');
    }

    const rawProductId = form.get('productId');
    let productId: number | null = null;
    if (typeof rawProductId === 'string' && rawProductId.trim() !== '') {
      const pid = Number(rawProductId);
      if (!Number.isSafeInteger(pid) || pid <= 0) {
        throw new PromoValidationError('Sản phẩm áp dụng không hợp lệ.');
      }
      const [prod] = await db.select({ id: products.id }).from(products).where(eq(products.id, pid));
      if (!prod) throw new PromoValidationError('Sản phẩm áp dụng không tồn tại.');
      productId = pid;
    }

    const buyQty = readPositiveInt(form, 'buyQty', 'Số lượng mua tối thiểu');
    const giftQty = readNonNegativeInt(form, 'giftQty', 'Số lượng tặng');
    if (promoTypeRaw === 'buy_x_get_y' && giftQty <= 0) {
      throw new PromoValidationError('Chương trình Mua X tặng Y phải có số lượng tặng > 0.');
    }

    const startDate = readIsoDate(form, 'startDate', 'Ngày bắt đầu');
    const endDate = readIsoDate(form, 'endDate', 'Ngày kết thúc');
    if (endDate < startDate) {
      throw new PromoValidationError('Ngày kết thúc phải sau hoặc bằng ngày bắt đầu.');
    }

    await db.insert(promotions).values({
      name,
      description,
      promoType: promoTypeRaw,
      productId,
      buyQty,
      giftQty,
      startDate,
      endDate,
      status: computeDateStatus(startDate, endDate),
    });

    revalidatePromoPaths();
    return { ok: true, message: `Đã tạo chương trình "${name}" thành công.` };
  } catch (err) {
    return toErrorResult(err, 'Chương trình khuyến mãi đã tồn tại.');
  }
}

export async function deletePromotionAction(
  _prev: PromoActionResult | null,
  form: FormData
): Promise<PromoActionResult> {
  try {
    await assertAdminSession();
    const id = readPositiveInt(form, 'id', 'ID chương trình');
    await db.delete(promotions).where(eq(promotions.id, id));
    revalidatePromoPaths();
    return { ok: true, message: 'Đã xóa chương trình khuyến mãi.' };
  } catch (err) {
    return toErrorResult(err, 'Không thể xóa chương trình.');
  }
}

// 3. Tạo Combo ưu đãi kèm danh sách sản phẩm con (combo_items)
export async function createComboAction(
  _prev: PromoActionResult | null,
  form: FormData
): Promise<PromoActionResult> {
  try {
    await assertAdminSession();
    const code = readText(form, 'code', 'Mã combo', 40).toUpperCase();
    if (!/^[A-Z0-9_-]{2,40}$/.test(code)) {
      throw new PromoValidationError('Mã combo chỉ gồm chữ, số, gạch ngang hoặc gạch dưới.');
    }
    const name = readText(form, 'name', 'Tên combo', 140);
    const description = readText(form, 'description', 'Mô tả combo', 400);
    const servingNote = (typeof form.get('servingNote') === 'string'
      ? String(form.get('servingNote')).trim()
      : '') || '2–4 người';
    const comboPrice = readPositiveInt(form, 'comboPrice', 'Giá bán combo');
    const rawItemsJson = readText(form, 'itemsJson', 'Danh sách sản phẩm trong combo', 4000);

    let parsedItems: { productId: number; quantity: number }[] = [];
    try {
      const arr = JSON.parse(rawItemsJson);
      if (!Array.isArray(arr)) throw new Error('not array');
      parsedItems = arr.map((it) => ({
        productId: Number(it.productId),
        quantity: Number(it.quantity),
      }));
    } catch {
      throw new PromoValidationError('Danh sách sản phẩm trong combo không hợp lệ.');
    }

    if (parsedItems.length === 0) {
      throw new PromoValidationError('Combo phải chứa ít nhất 1 sản phẩm.');
    }

    const mergedItems = new Map<number, number>();
    for (const item of parsedItems) {
      if (
        !Number.isSafeInteger(item.productId) ||
        item.productId <= 0 ||
        !Number.isSafeInteger(item.quantity) ||
        item.quantity <= 0
      ) {
        throw new PromoValidationError('Sản phẩm hoặc số lượng trong combo không hợp lệ.');
      }
      mergedItems.set(item.productId, (mergedItems.get(item.productId) ?? 0) + item.quantity);
    }

    const slugBase = toSlug(name) || code.toLowerCase();
    const slug = `${slugBase}-${code.toLowerCase()}`;

    await db.transaction(async (tx) => {
      let computedOriginal = 0;
      let fallbackImage =
        'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80';

      for (const [pid, qty] of mergedItems.entries()) {
        const [prod] = await tx.select().from(products).where(eq(products.id, pid)).limit(1);
        if (!prod) {
          throw new PromoValidationError(`Sản phẩm ID #${pid} không tồn tại.`);
        }
        computedOriginal += prod.price * qty;
        if (prod.imageUrl) fallbackImage = prod.imageUrl;
      }

      const rawOriginal = form.get('originalPrice');
      const customOriginal =
        typeof rawOriginal === 'string' && /^\d+$/.test(rawOriginal.trim())
          ? Number(rawOriginal.trim())
          : 0;
      const originalPrice = Math.max(customOriginal, computedOriginal, comboPrice);

      const [insertedCombo] = await tx
        .insert(combos)
        .values({
          code,
          name,
          slug,
          servingNote,
          description,
          comboPrice,
          originalPrice,
          imageUrl: fallbackImage,
          status: 'active',
        })
        .returning({ id: combos.id });

      for (const [pid, qty] of mergedItems.entries()) {
        await tx.insert(comboItems).values({
          comboId: insertedCombo.id,
          productId: pid,
          quantity: qty,
        });
      }
    });

    revalidatePromoPaths();
    return { ok: true, message: `Đã tạo Combo "${name}" (${code}) thành công.` };
  } catch (err) {
    return toErrorResult(err, 'Mã combo hoặc đường dẫn đã tồn tại.');
  }
}

export async function toggleComboStatusAction(
  _prev: PromoActionResult | null,
  form: FormData
): Promise<PromoActionResult> {
  try {
    await assertAdminSession();
    const id = readPositiveInt(form, 'id', 'ID combo');
    const [existing] = await db.select().from(combos).where(eq(combos.id, id)).limit(1);
    if (!existing) throw new PromoValidationError('Không tìm thấy combo.');
    const nextStatus = existing.status === 'active' ? 'inactive' : 'active';
    await db.update(combos).set({ status: nextStatus }).where(eq(combos.id, id));
    revalidatePromoPaths();
    return {
      ok: true,
      message: `Combo "${existing.name}" đã chuyển sang ${nextStatus === 'active' ? 'Đang bán' : 'Tạm ẩn'}.`,
    };
  } catch (err) {
    return toErrorResult(err, 'Không thể cập nhật trạng thái combo.');
  }
}

export async function deleteComboAction(
  _prev: PromoActionResult | null,
  form: FormData
): Promise<PromoActionResult> {
  try {
    await assertAdminSession();
    const id = readPositiveInt(form, 'id', 'ID combo');
    await db.delete(combos).where(eq(combos.id, id));
    revalidatePromoPaths();
    return { ok: true, message: 'Đã xóa combo ưu đãi.' };
  } catch (err) {
    return toErrorResult(err, 'Không thể xóa combo.');
  }
}
