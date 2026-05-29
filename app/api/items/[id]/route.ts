import { NextResponse } from "next/server";
import { getDb, ensureSchema, rowToItem } from "@/lib/db";

type Props = { params: Promise<{ id: string }> };

export async function PUT(request: Request, props: Props) {
  const { id } = await props.params;
  await ensureSchema();
  const db = getDb();
  const body = await request.json();

  const fields: string[] = [];
  const values: (string | number | null)[] = [];

  if (body.name !== undefined) { fields.push("name = ?"); values.push(body.name.trim()); }
  if (body.section_id !== undefined) { fields.push("section_id = ?"); values.push(body.section_id); }
  if (body.estimated_price !== undefined) { fields.push("estimated_price = ?"); values.push(body.estimated_price); }
  if (body.is_recurring !== undefined) { fields.push("is_recurring = ?"); values.push(body.is_recurring ? 1 : 0); }
  if (body.is_checked !== undefined) { fields.push("is_checked = ?"); values.push(body.is_checked ? 1 : 0); }
  if (body.quantity !== undefined) { fields.push("quantity = ?"); values.push(body.quantity); }
  if (body.unit !== undefined) { fields.push("unit = ?"); values.push(body.unit); }

  if (fields.length > 0) {
    await db.execute({
      sql: `UPDATE items SET ${fields.join(", ")} WHERE id = ?`,
      args: [...values, Number(id)],
    });
  }

  const result = await db.execute({
    sql: `SELECT i.*, s.name as section_name
          FROM items i LEFT JOIN sections s ON i.section_id = s.id
          WHERE i.id = ?`,
    args: [Number(id)],
  });
  return NextResponse.json(rowToItem(result.rows[0]));
}

export async function DELETE(_: Request, props: Props) {
  const { id } = await props.params;
  await ensureSchema();
  const db = getDb();
  await db.execute({
    sql: "DELETE FROM items WHERE id = ?",
    args: [Number(id)],
  });
  return NextResponse.json({ success: true });
}
