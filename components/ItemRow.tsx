"use client";

import React from "react";
import { Item } from "@/lib/types";
import PencilIcon from "../assets/PencilIcon";

interface Props {
  item: Item;
  onToggle: (id: number, checked: boolean) => void;
  onEdit: (item: Item) => void;
  onDelete: (id: number) => void;
  dragHandleProps?: React.HTMLAttributes<HTMLSpanElement>;
  reserveDragSpace?: boolean;
  style?: React.CSSProperties;
  isDragging?: boolean;
}

const ItemRow = React.forwardRef<HTMLLIElement, Props>(
  (
    { item, onToggle, onEdit, onDelete, dragHandleProps, reserveDragSpace, style, isDragging },
    ref,
  ) => {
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
        ref={ref}
        style={style}
        className={`list-group-item d-flex align-items-center gap-2 item-row${
          item.is_checked ? " item-checked" : ""
        }${isDragging ? " dragging" : ""}`}
      >
        {dragHandleProps ? (
          <span className="drag-handle flex-shrink-0" {...dragHandleProps}>
            ⠿
          </span>
        ) : reserveDragSpace ? (
          <span className="drag-handle flex-shrink-0" style={{ visibility: "hidden" }} aria-hidden="true">
            ⠿
          </span>
        ) : null}
        <input
          type="checkbox"
          className="form-check-input rounded-circle flex-shrink-0"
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
            <span className="badge ms-2 recurring-badge">↺ recurring</span>
          )}
        </label>
        {price && (
          <span className="text-muted small flex-shrink-0">{price}</span>
        )}
        <button
          className="edit-button btn btn-sm text-secondary p-0 flex-shrink-0"
          onClick={() => onEdit(item)}
          title="Edit item"
        >
          <PencilIcon />
        </button>
        <button
          className="delete-button btn btn-sm p-0 flex-shrink-0"
          onClick={() => onDelete(item.id)}
          title="Remove item"
        >
          ✕
        </button>
      </li>
    );
  },
);

ItemRow.displayName = "ItemRow";
export default ItemRow;
