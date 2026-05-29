"use client";

import { Item } from "@/lib/types";
import ItemRow from "./ItemRow";

interface Props {
  sectionName: string;
  items: Item[];
  onToggle: (id: number, checked: boolean) => void;
  onEdit: (item: Item) => void;
  onDelete: (id: number) => void;
}

export default function SectionGroup({
  sectionName,
  items,
  onToggle,
  onEdit,
  onDelete,
}: Props) {
  const unchecked = items.filter((i) => !i.is_checked);
  const checked = items.filter((i) => i.is_checked);
  const ordered = [...unchecked, ...checked];

  return (
    <div className="card section-card mb-3">
      <div className="card-header d-flex justify-content-between align-items-center py-2">
        <h6 className="mb-0 fw-semibold">{sectionName}</h6>
        <span className="badge bg-secondary">
          {unchecked.length}/{items.length}
        </span>
      </div>
      <ul className="list-group list-group-flush">
        {ordered.map((item) => (
          <ItemRow
            key={item.id}
            item={item}
            onToggle={onToggle}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </ul>
    </div>
  );
}
