import { NextResponse } from "next/server";
import { getDb, ensureSchema, rowToSection } from "@/lib/db";

type Props = { params: Promise<{ id: string }> };

export async function PUT(request: Request, props: Props) {
  const { id } = await props.params;
  await ensureSchema();
  const db = getDb();
  const { name } = await request.json();
  if (!name?.trim()) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 });
  }
  await db.execute({
    sql: "UPDATE sections SET name = ? WHERE id = ?",
    args: [name.trim(), Number(id)],
  });
  const result = await db.execute({
    sql: "SELECT * FROM sections WHERE id = ?",
    args: [Number(id)],
  });
  return NextResponse.json(rowToSection(result.rows[0]));
}

export async function DELETE(_: Request, props: Props) {
  const { id } = await props.params;
  await ensureSchema();
  const db = getDb();
  await db.execute({
    sql: "DELETE FROM sections WHERE id = ?",
    args: [Number(id)],
  });
  return NextResponse.json({ success: true });
}
