import { NextResponse } from "next/server";
import { getDb, ensureSchema } from "@/lib/db";

export async function POST(request: Request) {
  await ensureSchema();
  const db = getDb();
  const { items } = await request.json() as {
    items: { id: number; sort_order: number }[];
  };

  await db.batch(
    items.map(({ id, sort_order }) => ({
      sql: "UPDATE items SET sort_order = ? WHERE id = ?",
      args: [sort_order, id],
    }))
  );

  return NextResponse.json({ success: true });
}
