import { NextResponse } from "next/server";
import { getDb, ensureSchema } from "@/lib/db";

export async function POST() {
  await ensureSchema();
  const db = getDb();
  await db.batch([
    { sql: "DELETE FROM items WHERE is_recurring = 0 AND is_checked = 1", args: [] },
    { sql: "UPDATE items SET is_checked = 0 WHERE is_recurring = 1", args: [] },
  ]);
  return NextResponse.json({ success: true });
}
