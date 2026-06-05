import { createClient, Client, Row } from "@libsql/client";

let client: Client | null = null;
let schemaInitialized = false;

export function getDb(): Client {
  if (!client) {
    client = createClient({
      url: process.env.TURSO_DATABASE_URL!,
      authToken: process.env.TURSO_AUTH_TOKEN!,
    });
  }
  return client;
}

export async function ensureSchema() {
  if (schemaInitialized) return;
  const db = getDb();

  await db.executeMultiple(`
    CREATE TABLE IF NOT EXISTS sections (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      sort_order INTEGER DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      section_id INTEGER REFERENCES sections(id) ON DELETE SET NULL,
      estimated_price REAL DEFAULT 0,
      is_recurring INTEGER DEFAULT 0,
      is_checked INTEGER DEFAULT 0,
      quantity INTEGER DEFAULT 1,
      unit TEXT DEFAULT '',
      sort_order INTEGER DEFAULT 0
    );
  `);

  // Migration: add sort_order to items if the column doesn't exist yet
  const itemInfo = await db.execute("PRAGMA table_info(items)");
  const hasSortOrder = itemInfo.rows.some((r) => r.name === "sort_order");
  if (!hasSortOrder) {
    await db.execute("ALTER TABLE items ADD COLUMN sort_order INTEGER DEFAULT 0");
    await db.execute("UPDATE items SET sort_order = id");
  }

  const result = await db.execute("SELECT COUNT(*) as count FROM sections");
  if (Number(result.rows[0].count) === 0) {
    await db.batch([
      { sql: "INSERT OR IGNORE INTO sections (name, sort_order) VALUES (?, ?)", args: ["Produce", 1] },
      { sql: "INSERT OR IGNORE INTO sections (name, sort_order) VALUES (?, ?)", args: ["Dairy & Eggs", 2] },
      { sql: "INSERT OR IGNORE INTO sections (name, sort_order) VALUES (?, ?)", args: ["Meat & Seafood", 3] },
      { sql: "INSERT OR IGNORE INTO sections (name, sort_order) VALUES (?, ?)", args: ["Bakery", 4] },
      { sql: "INSERT OR IGNORE INTO sections (name, sort_order) VALUES (?, ?)", args: ["Frozen", 5] },
      { sql: "INSERT OR IGNORE INTO sections (name, sort_order) VALUES (?, ?)", args: ["Pantry", 6] },
      { sql: "INSERT OR IGNORE INTO sections (name, sort_order) VALUES (?, ?)", args: ["Snacks", 7] },
      { sql: "INSERT OR IGNORE INTO sections (name, sort_order) VALUES (?, ?)", args: ["Beverages", 8] },
      { sql: "INSERT OR IGNORE INTO sections (name, sort_order) VALUES (?, ?)", args: ["Household", 9] },
      { sql: "INSERT OR IGNORE INTO sections (name, sort_order) VALUES (?, ?)", args: ["Personal Care", 10] },
    ]);
  }

  schemaInitialized = true;
}

export function rowToSection(row: Row) {
  return {
    id: Number(row.id),
    name: String(row.name),
    sort_order: Number(row.sort_order),
  };
}

export function rowToItem(row: Row) {
  return {
    id: Number(row.id),
    name: String(row.name),
    section_id: row.section_id != null ? Number(row.section_id) : null,
    section_name: row.section_name != null ? String(row.section_name) : null,
    estimated_price: Number(row.estimated_price ?? 0),
    is_recurring: Number(row.is_recurring) === 1,
    is_checked: Number(row.is_checked) === 1,
    quantity: Number(row.quantity ?? 1),
    unit: String(row.unit ?? ""),
    sort_order: Number(row.sort_order ?? 0),
  };
}
