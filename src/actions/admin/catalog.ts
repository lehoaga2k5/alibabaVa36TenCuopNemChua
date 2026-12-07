'use server';

import fs from 'node:fs/promises';
import path from 'node:path';
import { revalidatePath } from 'next/cache';
import { and, eq, gte, sql } from 'drizzle-orm';
import {
  categories,
  db,
  inventoryBatches,
  inventoryTransactions,
  orderItems,
  products,
} from '@/db';
import { getSession } from '@/lib/auth';

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const CODE_REGEX = /^[A-Za-z0-9_-]{2,64}$/;
const MS_PER_DAY = 24 * 60 * 60 * 1000;
const EXPIRING_SOON_DAYS = 15;
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const ALLOWED_EXT = new Set(['.png', '.jpg', '.jpeg', '.webp']);

class ActionValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ActionValidationError';
  }
}

async function assertAdminSession(): Promise<void> {
  const session = await getSession();
  if (!session || session.role !== 'admin') {
    throw new ActionValidationError(
      'Bạn không có quyền quản trị để thực hiện thao tác này.'
    );
  }
}

function readRequiredString(
  form: FormData,
  key: string,
  label: string,
  maxLength = 255
): string {
  const raw = form.get(key);
  if (typeof raw !== 'string') {
    throw new ActionValidationError(`Vui lòng nhập ${label}.`);
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    throw new ActionValidationError(`${label} không được để trống.`);
  }
  if (trimmed.length > maxLength) {
    throw new ActionValidationError(
      `${label} không được vượt quá ${maxLength} ký tự.`
    );
  }
  return trimmed;
}

function readOptionalString(form: FormData, key: string, maxLength = 800): string {
  const raw = form.get(key);
  if (typeof raw !== 'string') return '';
  return raw.trim().slice(0, maxLength);
}

function readValidCode(form: FormData, key: string, label: string): string {
  const value = readRequiredString(form, key, label, 64).toUpperCase();
  if (!CODE_REGEX.test(value)) {
    throw new ActionValidationError(
      `${label} chỉ được chứa chữ cái, chữ số, dấu gạch ngang hoặc gạch dưới (2–64 ký tự).`
    );
  }
  return value;
}

function readValidSlug(form: FormData, key: string, label: string): string {
  const value = readRequiredString(form, key, label, 120).toLowerCase();
  if (!SLUG_REGEX.test(value)) {
    throw new ActionValidationError(
      `${label} không hợp lệ (chỉ gồm chữ thường không dấu, số và dấu gạch ngang).`
    );
  }
  return value;
}

function readPositiveSafeInt(form: FormData, key: string, label: string): number {
  const raw = readRequiredString(form, key, label, 32);
  if (!/^\d+$/.test(raw)) {
    throw new ActionValidationError(`${label} phải là số nguyên dương hợp lệ.`);
  }
  const parsed = Number(raw);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) {
    throw new ActionValidationError(
      `${label} phải là số nguyên dương nằm trong giới hạn an toàn.`
    );
  }
  return parsed;
}

function readValidIsoDate(
  form: FormData,
  key: string,
  label: string
): { iso: string; timestamp: number } {
  const raw = readRequiredString(form, key, label, 10);
  const timestamp = Date.parse(raw);
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(raw) ||
    !Number.isFinite(timestamp) ||
    new Date(timestamp).toISOString().slice(0, 10) !== raw
  ) {
    throw new ActionValidationError(`${label} không hợp lệ.`);
  }
  return { iso: raw, timestamp };
}

async function saveOptionalProductImage(form: FormData): Promise<string | null> {
  const file = form.get('imageFile');
  if (!(file instanceof File) || file.size === 0) {
    const urlStr = readOptionalString(form, 'imageUrl', 500);
    return urlStr || null;
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    throw new ActionValidationError('Ảnh sản phẩm không được vượt quá 5MB.');
  }

  const ext = path.extname(file.name).toLowerCase() || '.png';
  if (!ALLOWED_EXT.has(ext)) {
    throw new ActionValidationError('Chỉ hỗ trợ định dạng ảnh PNG, JPG hoặc WEBP.');
  }

  const uploadDir = path.join(process.cwd(), 'public', 'uploads');
  await fs.mkdir(uploadDir, { recursive: true });
  const filename = `prod-${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(path.join(uploadDir, filename), buffer);
  return `/uploads/${filename}`;
}

function revalidateCatalogAndStorefront(): void {
  revalidatePath('/');
  revalidatePath('/products');
  revalidatePath('/combos');
  revalidatePath('/admin');
  revalidatePath('/admin/categories');
  revalidatePath('/admin/products');
  revalidatePath('/admin/warehouse');
}

function formatActionError(error: unknown, duplicateMessage: string): string {
  if (error instanceof ActionValidationError) {
    return error.message;
  }
  for (let cause = error; cause instanceof Error; cause = cause.cause) {
    if (/unique constraint/i.test(cause.message)) return duplicateMessage;
  }
  return 'Đã xảy ra lỗi hệ thống. Vui lòng thử lại sau.';
}

export async function createCategory(
  _previous: string,
  form: FormData
): Promise<string> {
  try {
    await assertAdminSession();

    const code = readValidCode(form, 'code', 'Mã danh mục');
    const name = readRequiredString(form, 'name', 'Tên danh mục', 120);
    const slug = readValidSlug(form, 'slug', 'Đường dẫn (slug) danh mục');
    const description = readOptionalString(form, 'description', 400);

    await db.insert(categories).values({
      code,
      name,
      slug,
      description,
    });

    revalidateCatalogAndStorefront();
    return `Tạo danh mục "${name}" (${code}) thành công.`;
  } catch (error) {
    return formatActionError(
      error,
      'Mã danh mục hoặc đường dẫn (slug) đã tồn tại trong hệ thống.'
    );
  }
}

export async function updateCategory(
  _previous: string,
  form: FormData
): Promise<string> {
  try {
    await assertAdminSession();

    const id = readPositiveSafeInt(form, 'id', 'ID danh mục');
    const name = readRequiredString(form, 'name', 'Tên danh mục', 120);
    const description = readOptionalString(form, 'description', 400);

    const updated = await db
      .update(categories)
      .set({ name, description })
      .where(eq(categories.id, id))
      .returning({ id: categories.id });

    if (updated.length === 0) {
      throw new ActionValidationError('Không tìm thấy danh mục cần cập nhật.');
    }

    revalidateCatalogAndStorefront();
    return `Đã cập nhật danh mục "${name}" thành công.`;
  } catch (error) {
    return formatActionError(error, 'Thông tin danh mục bị trùng lặp.');
  }
}

export async function deleteCategory(
  _previous: string,
  form: FormData
): Promise<string> {
  try {
    await assertAdminSession();

    const id = readPositiveSafeInt(form, 'id', 'ID danh mục');
    const linked = await db
      .select({ id: products.id })
      .from(products)
      .where(eq(products.categoryId, id))
      .limit(1);

    if (linked.length > 0) {
      throw new ActionValidationError(
        'Không thể xóa danh mục đang có sản phẩm. Vui lòng chuyển sản phẩm sang danh mục khác trước.'
      );
    }

    await db.delete(categories).where(eq(categories.id, id));
    revalidateCatalogAndStorefront();
    return 'Đã xóa danh mục thành công.';
  } catch (error) {
    return formatActionError(error, 'Không thể xóa danh mục.');
  }
}

export async function createProduct(
  _previous: string,
  form: FormData
): Promise<string> {
  try {
    await assertAdminSession();

    const code = readValidCode(form, 'code', 'Mã sản phẩm');
    const name = readRequiredString(form, 'name', 'Tên sản phẩm', 160);
    const slug = readValidSlug(form, 'slug', 'Đường dẫn (slug) sản phẩm');
    const categoryId = readPositiveSafeInt(form, 'categoryId', 'Danh mục');
    const price = readPositiveSafeInt(form, 'price', 'Giá bán');
    const unit = readRequiredString(form, 'unit', 'Đơn vị tính', 40);
    const description = readOptionalString(form, 'description', 1000);
    const statusRaw = readOptionalString(form, 'status', 20);
    const status = statusRaw === 'inactive' ? 'inactive' : 'active';
    const imageUrl =
      (await saveOptionalProductImage(form)) ||
      'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80';

    const existingCategory = await db
      .select({ id: categories.id })
      .from(categories)
      .where(eq(categories.id, categoryId))
      .limit(1);

    if (existingCategory.length === 0) {
      throw new ActionValidationError(
        'Danh mục được chọn không tồn tại trong hệ thống.'
      );
    }

    const nowIso = new Date().toISOString();

    await db.insert(products).values({
      code,
      name,
      slug,
      categoryId,
      price,
      unit,
      description,
      imageUrl,
      status,
      createdAt: nowIso,
      updatedAt: nowIso,
    });

    revalidateCatalogAndStorefront();
    return `Tạo sản phẩm "${name}" (${code}) thành công.`;
  } catch (error) {
    return formatActionError(
      error,
      'Mã sản phẩm hoặc đường dẫn (slug) đã tồn tại trong hệ thống.'
    );
  }
}

export async function updateProduct(
  _previous: string,
  form: FormData
): Promise<string> {
  try {
    await assertAdminSession();

    const id = readPositiveSafeInt(form, 'id', 'ID sản phẩm');
    const name = readRequiredString(form, 'name', 'Tên sản phẩm', 160);
    const categoryId = readPositiveSafeInt(form, 'categoryId', 'Danh mục');
    const price = readPositiveSafeInt(form, 'price', 'Giá bán');
    const unit = readRequiredString(form, 'unit', 'Đơn vị tính', 40);
    const description = readOptionalString(form, 'description', 1000);
    const statusRaw = readOptionalString(form, 'status', 20);
    const status = statusRaw === 'inactive' ? 'inactive' : 'active';
    const uploadedImage = await saveOptionalProductImage(form);

    const [existing] = await db
      .select({ id: products.id, imageUrl: products.imageUrl })
      .from(products)
      .where(eq(products.id, id))
      .limit(1);

    if (!existing) {
      throw new ActionValidationError('Không tìm thấy sản phẩm cần chỉnh sửa.');
    }

    await db
      .update(products)
      .set({
        name,
        categoryId,
        price,
        unit,
        description,
        status,
        imageUrl: uploadedImage ?? existing.imageUrl,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(products.id, id));

    revalidateCatalogAndStorefront();
    return `Đã cập nhật sản phẩm "${name}" thành công.`;
  } catch (error) {
    return formatActionError(error, 'Không thể cập nhật sản phẩm.');
  }
}

export async function deleteProduct(
  _previous: string,
  form: FormData
): Promise<string> {
  try {
    await assertAdminSession();

    const id = readPositiveSafeInt(form, 'id', 'ID sản phẩm');

    const [usedInOrders, usedInBatches] = await Promise.all([
      db.select({ id: orderItems.id }).from(orderItems).where(eq(orderItems.productId, id)).limit(1),
      db
        .select({ id: inventoryBatches.id })
        .from(inventoryBatches)
        .where(eq(inventoryBatches.productId, id))
        .limit(1),
    ]);

    if (usedInOrders.length > 0 || usedInBatches.length > 0) {
      await db
        .update(products)
        .set({ status: 'inactive', updatedAt: new Date().toISOString() })
        .where(eq(products.id, id));
      revalidateCatalogAndStorefront();
      return 'Sản phẩm đã phát sinh đơn hàng/lô kho nên đã chuyển sang trạng thái "Ngừng bán".';
    }

    await db.delete(products).where(eq(products.id, id));
    revalidateCatalogAndStorefront();
    return 'Đã xóa sản phẩm thành công.';
  } catch (error) {
    return formatActionError(error, 'Không thể xóa sản phẩm.');
  }
}

export async function receiveBatch(
  _previous: string,
  form: FormData
): Promise<string> {
  try {
    await assertAdminSession();

    const batchCode = readValidCode(form, 'batchCode', 'Mã lô hàng');
    const productId = readPositiveSafeInt(form, 'productId', 'Sản phẩm');
    const quantity = readPositiveSafeInt(form, 'quantity', 'Số lượng nhập');
    const importPrice = readPositiveSafeInt(form, 'importPrice', 'Giá nhập');
    const importedAt = readValidIsoDate(form, 'importedAt', 'Ngày nhập kho');
    const expiryDate = readValidIsoDate(form, 'expiryDate', 'Hạn sử dụng');

    if (expiryDate.timestamp <= importedAt.timestamp) {
      throw new ActionValidationError(
        'Hạn sử dụng phải sau thời điểm nhập kho.'
      );
    }

    const now = new Date();
    const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(now);
    const nowTimestamp = Date.parse(today);
    if (importedAt.timestamp > nowTimestamp) {
      throw new ActionValidationError('Ngày nhập không được ở tương lai.');
    }
    if (expiryDate.timestamp < nowTimestamp) {
      throw new ActionValidationError(
        'Không thể nhập kho lô hàng đã hết hạn sử dụng.'
      );
    }

    const status =
      expiryDate.timestamp - nowTimestamp <= EXPIRING_SOON_DAYS * MS_PER_DAY
        ? 'expiring_soon'
        : 'good';
    const nowIso = now.toISOString();

    const productName = await db.transaction(async (tx) => {
      const existingProduct = await tx
        .select({ id: products.id, name: products.name })
        .from(products)
        .where(eq(products.id, productId))
        .limit(1);

      if (existingProduct.length === 0) {
        throw new ActionValidationError(
          'Sản phẩm cần nhập lô không tồn tại trong hệ thống.'
        );
      }

      const existingBatch = await tx
        .select({ id: inventoryBatches.id })
        .from(inventoryBatches)
        .where(eq(inventoryBatches.batchCode, batchCode))
        .limit(1);

      if (existingBatch.length > 0) {
        throw new ActionValidationError(
          `Mã lô hàng "${batchCode}" đã tồn tại. Giao dịch đã được hoàn tác.`
        );
      }

      const insertedBatches = await tx
        .insert(inventoryBatches)
        .values({
          batchCode,
          productId,
          quantityInitial: quantity,
          quantityRemaining: quantity,
          importPrice,
          importedAt: importedAt.iso,
          expiryDate: expiryDate.iso,
          status,
        })
        .returning({ id: inventoryBatches.id });

      const batchId = insertedBatches[0]?.id;
      if (!batchId) {
        throw new Error('Failed to insert inventory batch.');
      }

      await tx.insert(inventoryTransactions).values({
        batchId,
        productId,
        type: 'import',
        quantityChange: quantity,
        note: `Nhập lô ${batchCode} (HSD ${expiryDate.iso})`,
        createdAt: nowIso,
      });

      const updatedProducts = await tx
        .update(products)
        .set({
          stock: sql`${products.stock} + ${quantity}`,
          updatedAt: nowIso,
        })
        .where(eq(products.id, productId))
        .returning({ id: products.id });

      if (updatedProducts.length === 0) {
        throw new ActionValidationError(
          'Không thể cập nhật tồn kho sản phẩm. Giao dịch đã được hoàn tác.'
        );
      }

      return existingProduct[0].name;
    });

    revalidateCatalogAndStorefront();

    const expiryWarning =
      status === 'expiring_soon'
        ? ' Lưu ý: Lô hàng có hạn sử dụng từ 15 ngày trở xuống (sắp hết hạn).'
        : '';

    return `Nhập kho lô "${batchCode}" (+${quantity}) cho sản phẩm "${productName}" thành công.${expiryWarning}`;
  } catch (error) {
    return formatActionError(
      error,
      'Mã lô hàng đã tồn tại trong hệ thống. Giao dịch đã được hoàn tác.'
    );
  }
}

export async function adjustBatchStock(
  _previous: string,
  form: FormData
): Promise<string> {
  try {
    await assertAdminSession();

    const batchId = readPositiveSafeInt(form, 'batchId', 'Lô hàng');
    const mode = readRequiredString(form, 'mode', 'Loại điều chỉnh', 20);
    const quantity = readPositiveSafeInt(form, 'quantity', 'Số lượng điều chỉnh');
    const rawNote = form.get('note');
    const note = typeof rawNote === 'string' ? rawNote.trim().slice(0, 240) : '';

    if (mode !== 'export' && mode !== 'adjust_add' && mode !== 'adjust_sub') {
      throw new ActionValidationError('Loại giao dịch điều chỉnh không hợp lệ.');
    }

    const delta = mode === 'adjust_add' ? quantity : -quantity;
    const txType: 'export' | 'adjust' = mode === 'export' ? 'export' : 'adjust';
    const nowIso = new Date().toISOString();

    const summary = await db.transaction(async (tx) => {
      const [batch] = await tx
        .select()
        .from(inventoryBatches)
        .where(eq(inventoryBatches.id, batchId))
        .limit(1);

      if (!batch) {
        throw new ActionValidationError('Lô hàng được chọn không tồn tại.');
      }

      if (delta < 0) {
        const deduct = Math.abs(delta);
        const updatedBatch = await tx
          .update(inventoryBatches)
          .set({
            quantityRemaining: sql`${inventoryBatches.quantityRemaining} - ${deduct}`,
          })
          .where(
            and(
              eq(inventoryBatches.id, batchId),
              gte(inventoryBatches.quantityRemaining, deduct)
            )
          )
          .returning({ quantityRemaining: inventoryBatches.quantityRemaining });

        if (updatedBatch.length === 0) {
          throw new ActionValidationError(
            `Lô ${batch.batchCode} chỉ còn ${batch.quantityRemaining}, không thể trừ ${deduct}.`
          );
        }

        await tx
          .update(products)
          .set({
            stock: sql`MAX(${products.stock} - ${deduct}, 0)`,
            updatedAt: nowIso,
          })
          .where(eq(products.id, batch.productId));
      } else {
        await tx
          .update(inventoryBatches)
          .set({
            quantityRemaining: sql`${inventoryBatches.quantityRemaining} + ${delta}`,
          })
          .where(eq(inventoryBatches.id, batchId));

        await tx
          .update(products)
          .set({
            stock: sql`${products.stock} + ${delta}`,
            updatedAt: nowIso,
          })
          .where(eq(products.id, batch.productId));
      }

      await tx.insert(inventoryTransactions).values({
        batchId,
        productId: batch.productId,
        type: txType,
        quantityChange: delta,
        note:
          note ||
          (mode === 'export'
            ? `Xuất kho thủ công từ lô ${batch.batchCode}`
            : `Điều chỉnh kiểm kê lô ${batch.batchCode}`),
        createdAt: nowIso,
      });

      return `${batch.batchCode} (${delta > 0 ? `+${delta}` : delta})`;
    });

    revalidateCatalogAndStorefront();
    return `Đã cập nhật tồn kho lô ${summary} thành công.`;
  } catch (error) {
    return formatActionError(error, 'Không thể điều chỉnh tồn kho lô hàng.');
  }
}
