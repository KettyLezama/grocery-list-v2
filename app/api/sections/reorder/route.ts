import { NextResponse } from "next/server";
import { getDb, ensureSchema } from "@/lib/db";

export async function POST(request: Request) {
  await ensureSchema();
  const db = getDb();
  const { sections } = await request.json() as {
    sections: { id: number; sort_order: number }[];
  };

  await db.batch(
    sections.map(({ id, sort_order }) => ({
      sql: "UPDATE sections SET sort_order = ? WHERE id = ?",
      args: [sort_order, id],
    }))
  );

  return NextResponse.json({ success: true });
}
