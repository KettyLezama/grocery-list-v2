import { NextResponse } from "next/server";
import { getDb, ensureSchema, rowToItem } from "@/lib/db";

export async function GET() {
  await ensureSchema();
  const db = getDb();
  const result = await db.execute(
    `SELECT i.*, s.name as section_name
     FROM items i
     LEFT JOIN sections s ON i.section_id = s.id
     ORDER BY s.sort_order, s.name, i.is_checked, i.sort_order, i.name`,
  );
  return NextResponse.json(result.rows.map(rowToItem));
}

export async function POST(request: Request) {
  await ensureSchema();
  const db = getDb();
  const { name, section_id, estimated_price, is_recurring, quantity, unit } =
    await request.json();
  if (!name?.trim()) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 });
  }
  const result = await db.execute({
    sql: `INSERT INTO items (name, section_id, estimated_price, is_recurring, quantity, unit)
          VALUES (?, ?, ?, ?, ?, ?)`,
    args: [
      name.trim(),
      section_id ?? null,
      estimated_price ?? 0,
      is_recurring ? 1 : 0,
      quantity ?? 1,
      unit ?? "",
    ],
  });
  if (result.lastInsertRowid === undefined) {
    throw new Error("Insert failed — no row id returned");
  }
  const row = await db.execute({
    sql: `SELECT i.*, s.name as section_name
          FROM items i LEFT JOIN sections s ON i.section_id = s.id
          WHERE i.id = ?`,
    args: [result.lastInsertRowid],
  });
  return NextResponse.json(rowToItem(row.rows[0]), { status: 201 });
}
