import { NextResponse } from 'next/server';
import { desc, inArray } from 'drizzle-orm';
import { db, orderItems, orders } from '@/db';
import { getSession } from '@/lib/auth';
import { ORDER_STATUS_META, type OrderStatus } from '@/lib/constants';
import { formatDateTimeVN } from '@/lib/format';

function csvCell(value: string | number | null | undefined): string {
  const str = String(value ?? '');
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export async function GET(request: Request) {
  const session = await getSession();
  if (!session || session.role !== 'admin') {
    return NextResponse.json(
      { error: 'Bạn cần đăng nhập tài khoản Quản trị để xuất báo cáo.' },
      { status: 401 }
    );
  }

  const { searchParams } = new URL(request.url);
  const from = (searchParams.get('from') ?? '').trim();
  const to = (searchParams.get('to') ?? '').trim();

  const allOrders = await db.select().from(orders).orderBy(desc(orders.createdAt));
  const filteredOrders = allOrders.filter((o) => {
    const d = o.createdAt.slice(0, 10);
    if (from && d < from) return false;
    if (to && d > to) return false;
    return true;
  });

  const orderIds = filteredOrders.map((o) => o.id);
  const itemsByOrder = new Map<number, string[]>();

  if (orderIds.length > 0) {
    const items = await db
      .select({
        orderId: orderItems.orderId,
        itemName: orderItems.itemName,
        quantity: orderItems.quantity,
      })
      .from(orderItems)
      .where(inArray(orderItems.orderId, orderIds));

    for (const item of items) {
      const list = itemsByOrder.get(item.orderId) ?? [];
      list.push(`${item.itemName} x${item.quantity}`);
      itemsByOrder.set(item.orderId, list);
    }
  }

  const header = [
    'Mã đơn hàng',
    'Ngày đặt',
    'Khách hàng',
    'Số điện thoại',
    'Sản phẩm',
    'Tạm tính (VND)',
    'Phí giao hàng (VND)',
    'Giảm giá (VND)',
    'Tổng thanh toán (VND)',
    'Trạng thái thanh toán',
    'Trạng thái đơn hàng',
  ].map(csvCell);

  const lines = [header.join(',')];

  for (const o of filteredOrders) {
    const statusLabel = ORDER_STATUS_META[o.orderStatus as OrderStatus]?.label ?? o.orderStatus;
    const payLabel = o.paymentStatus === 'paid' ? 'Đã thanh toán' : 'Chưa thanh toán';
    const row = [
      `#${o.orderCode}`,
      formatDateTimeVN(o.createdAt),
      o.receiverName,
      o.receiverPhone,
      (itemsByOrder.get(o.id) ?? []).join(' | '),
      o.subtotal,
      o.shippingFee,
      o.discountAmount,
      o.totalAmount,
      payLabel,
      statusLabel,
    ].map(csvCell);
    lines.push(row.join(','));
  }

  const bom = '\uFEFF';
  const csvContent = bom + lines.join('\r\n');

  return new NextResponse(csvContent, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="bao-cao-nem-chua-36.csv"',
      'Cache-Control': 'no-store',
    },
  });
}
