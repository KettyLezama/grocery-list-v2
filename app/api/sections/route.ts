import { NextResponse } from "next/server";
import { getDb, ensureSchema, rowToSection } from "@/lib/db";

export async function GET() {
  await ensureSchema();
  const db = getDb();
  const result = await db.execute(
    "SELECT * FROM sections ORDER BY sort_order, name",
  );
  return NextResponse.json(result.rows.map(rowToSection));
}

export async function POST(request: Request) {
  await ensureSchema();
  const db = getDb();
  const { name } = await request.json();
  if (!name?.trim()) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 });
  }
  const maxResult = await db.execute(
    "SELECT MAX(sort_order) as max FROM sections",
  );
  const max = Number(maxResult.rows[0].max ?? 0);
  const result = await db.execute({
    sql: "INSERT INTO sections (name, sort_order) VALUES (?, ?)",
    args: [name.trim(), max + 1],
  });
  if (result.lastInsertRowid === undefined) {
    throw new Error("Insert failed — no row id returned");
  }
  const row = await db.execute({
    sql: "SELECT * FROM sections WHERE id = ?",
    args: [result.lastInsertRowid],
  });
  return NextResponse.json(rowToSection(row.rows[0]), { status: 201 });
}
