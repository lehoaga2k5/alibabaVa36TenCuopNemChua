// Đổi tên bảng và cột của database CŨ (tên tiếng Anh) sang tên tiếng Việt trong schema.ts.
// Chạy một lần: npm run db:doi-ten
//
// - Giữ nguyên toàn bộ dữ liệu: chỉ đổi tên, không xóa hay tạo lại bảng.
// - Chạy lại nhiều lần cũng an toàn: bảng nào đã đổi rồi thì bỏ qua.
// - Tất cả lệnh chạy trong một transaction: lỗi giữa chừng thì không có gì bị đổi.
//
// Cách tìm tên cũ: trước đây tên trong database luôn là tên trong code viết dạng snake_case,
// ví dụ bảng `orderStatusLogs` là `order_status_logs`, cột `fullName` là `full_name`.
//
// Bảng/cột thêm SAU lần đổi tên (database cũ chưa có) được bỏ qua ở đây;
// chạy `npm run db:push` sau lệnh này để tạo chúng.
import { createClient } from '@libsql/client';
import { getTableColumns, is } from 'drizzle-orm';
import { getTableConfig, SQLiteTable } from 'drizzle-orm/sqlite-core';
import * as schema from './schema';

const client = createClient({ url: process.env.DATABASE_URL || 'file:./data/nemchua36.db' });

/** Thêm sau lần đổi tên: không có trong database cũ, db:push sẽ tạo. */
const ADDED_LATER_TABLES = new Set(['luot_huu_ich_danh_gia', 'phan_hoi_danh_gia']);
const ADDED_LATER_COLUMNS: Record<string, string[]> = {
  nguoi_dung: ['anh_dai_dien'],
  danh_gia: ['anh_danh_gia'],
};

function toSnakeCase(name: string) {
  return name.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
}

async function tableExists(name: string) {
  const result = await client.execute({
    sql: "SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = ?",
    args: [name],
  });
  return result.rows.length > 0;
}

async function columnNames(table: string) {
  const result = await client.execute(`PRAGMA table_info(\`${table}\`)`);
  return result.rows.map((row) => String(row.name));
}

async function main() {
  const statements: string[] = [];
  const renamedTables: string[] = [];
  let alreadyDone = 0;

  for (const [codeName, table] of Object.entries(schema)) {
    if (!is(table, SQLiteTable)) continue;

    const newTable = getTableConfig(table).name;
    const oldTable = toSnakeCase(codeName);

    if (await tableExists(newTable)) {
      alreadyDone++;
      continue;
    }
    if (ADDED_LATER_TABLES.has(newTable)) continue;
    if (!(await tableExists(oldTable))) {
      throw new Error(`Không thấy bảng "${oldTable}" hay "${newTable}". Database này có đúng của dự án không?`);
    }

    const oldColumns = await columnNames(oldTable);
    statements.push(`ALTER TABLE \`${oldTable}\` RENAME TO \`${newTable}\``);

    for (const [codeColumn, column] of Object.entries(getTableColumns(table))) {
      const oldColumn = toSnakeCase(codeColumn);
      if (ADDED_LATER_COLUMNS[newTable]?.includes(column.name) && !oldColumns.includes(oldColumn)) continue;
      if (!oldColumns.includes(oldColumn)) {
        throw new Error(`Bảng "${oldTable}" thiếu cột "${oldColumn}". Dừng lại, chưa đổi gì.`);
      }
      if (oldColumn !== column.name) {
        statements.push(`ALTER TABLE \`${newTable}\` RENAME COLUMN \`${oldColumn}\` TO \`${column.name}\``);
      }
      // Cột UNIQUE có một chỉ mục mang tên bảng + tên cột, nên phải đặt lại tên cho khớp.
      if (column.isUnique && column.uniqueName) {
        statements.push(`DROP INDEX IF EXISTS \`${oldTable}_${oldColumn}_unique\``);
        statements.push(`CREATE UNIQUE INDEX \`${column.uniqueName}\` ON \`${newTable}\` (\`${column.name}\`)`);
      }
    }
    renamedTables.push(`${oldTable} -> ${newTable}`);
  }

  if (statements.length === 0) {
    console.log(`Database đã dùng tên tiếng Việt (${alreadyDone} bảng). Không cần đổi gì.`);
    return;
  }

  await client.batch(statements, 'write');
  console.log(`Đã đổi tên ${renamedTables.length} bảng sang tiếng Việt:`);
  for (const line of renamedTables) console.log(`  ${line}`);
}

main()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => client.close());
