"use client";

import { Item } from "@/lib/types";

interface Props {
  item: Item;
  onToggle: (id: number, checked: boolean) => void;
  onEdit: (item: Item) => void;
  onDelete: (id: number) => void;
}

export default function ItemRow({ item, onToggle, onEdit, onDelete }: Props) {
  const label = [
    item.quantity > 0 ? `${item.quantity}` : "",
    item.unit ? `${item.unit}${item.quantity > 1 ? "s of" : " of"}` : "",
    item.name,
  ]
    .filter(Boolean)
    .join(" ");

  const price =
    item.estimated_price > 0
      ? `$${(item.estimated_price * item.quantity).toFixed(2)}`
      : null;

  return (
    <li
      className={`list-group-item d-flex align-items-center gap-2 item-row${
        item.is_checked ? " item-checked" : ""
      }`}
    >
      <input
        type="checkbox"
        className="form-check-input flex-shrink-0"
        checked={item.is_checked}
        onChange={(e) => onToggle(item.id, e.target.checked)}
        id={`item-${item.id}`}
      />
      <label
        className="form-check-label flex-grow-1 mb-0"
        htmlFor={`item-${item.id}`}
        style={{ cursor: "pointer" }}
      >
        {label}
        {item.is_recurring && (
          <span className="badge bg-info text-dark ms-2 recurring-badge">
            recurring
          </span>
        )}
      </label>
      {price && <span className="text-muted small flex-shrink-0">{price}</span>}
      <button
        className="btn btn-link btn-sm text-secondary p-0 flex-shrink-0"
        onClick={() => onEdit(item)}
        title="Edit item"
      >
        ✏
      </button>
      <button
        className="btn btn-link btn-sm text-danger p-0 flex-shrink-0"
        onClick={() => onDelete(item.id)}
        title="Remove item"
      >
        ✕
      </button>
    </li>
  );
}
