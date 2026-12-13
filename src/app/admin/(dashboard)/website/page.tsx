/**
 * 🛠️ THÀNH VIÊN A — QUẢN TRỊ NỘI DUNG WEBSITE (CMS 6 KHỐI TRANG CHỦ)
 * Figma Nodes: 841:12146 (Tổng quan 6 khối), 841:12227 -> 841:12807
 */

import { getCmsHomeBlocks } from '@/actions/admin/site-config';
import { CmsEditor } from '@/components/admin/cms-editor';

export const dynamic = 'force-dynamic';

export default async function AdminWebsiteCmsPage() {
  const initialConfig = await getCmsHomeBlocks();
  return <CmsEditor initialConfig={initialConfig} />;
}
