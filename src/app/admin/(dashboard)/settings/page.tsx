/**
 * 🛠️ THÀNH VIÊN A — CÀI ĐẶT HỆ THỐNG & THANH TOÁN GIAO HÀNG
 * Figma Nodes: 840:11746 (Cài đặt chung), 841:11837 (Thanh toán & Giao hàng)
 */

import { getStoreSettings } from '@/actions/admin/site-config';
import { SettingsForm } from '@/components/admin/settings-form';

export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  const settings = await getStoreSettings();
  return <SettingsForm initial={settings} />;
}
