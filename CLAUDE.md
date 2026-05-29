@AGENTS.md

# Grocery List App

## Stack
- **Framework:** Next.js 16 (App Router) + TypeScript
- **Styling:** Bootstrap 5
- **Database:** Turso (cloud SQLite via `@libsql/client`)

## Running Locally

Port 3000 is taken by a separate Rails app, so always start on 3001:

```bash
cd ~/Development/grocery-list-v2
PORT=3001 npm run dev
```

App will be available at: http://localhost:3001

## Environment Variables

Stored in `.env.local` (gitignored). Required vars:

```
TURSO_DATABASE_URL=libsql://...
TURSO_AUTH_TOKEN=...
```

## Project Structure

```
app/
  api/
    sections/         → GET, POST sections
    sections/[id]/    → PUT, DELETE section
    items/            → GET, POST items
    items/[id]/       → PUT, DELETE item
    items/reset/      → POST — new trip reset
components/
  ShoppingList.tsx    → main client component, all state lives here
  SectionGroup.tsx    → items grouped by aisle
  ItemRow.tsx         → individual item row
  AddItemModal.tsx    → add & edit item modal
  ManageSectionsModal.tsx → create, rename, delete sections
  BudgetTracker.tsx   → sticky budget header
lib/
  db.ts               → Turso client, schema init, row helpers
  types.ts            → shared TypeScript interfaces
```
