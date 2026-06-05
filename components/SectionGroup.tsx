"use client";

import React from "react";
import {
  DndContext,
  closestCenter,
  DragEndEvent,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Item } from "@/lib/types";
import ItemRow from "./ItemRow";

// Sortable wrapper for a single item row
function SortableItemRow({
  item,
  onToggle,
  onEdit,
  onDelete,
}: {
  item: Item;
  onToggle: (id: number, checked: boolean) => void;
  onEdit: (item: Item) => void;
  onDelete: (id: number) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });

  return (
    <ItemRow
      ref={setNodeRef}
      item={item}
      onToggle={onToggle}
      onEdit={onEdit}
      onDelete={onDelete}
      dragHandleProps={{ ...attributes, ...listeners }}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      isDragging={isDragging}
    />
  );
}

interface Props {
  sectionName: string;
  items: Item[];
  onToggle: (id: number, checked: boolean) => void;
  onEdit: (item: Item) => void;
  onDelete: (id: number) => void;
  onReorderItems: (reordered: Item[]) => void;
  onAddItem: () => void;
  dragHandleProps?: React.HTMLAttributes<HTMLSpanElement>;
}

export default function SectionGroup({
  sectionName,
  items,
  onToggle,
  onEdit,
  onDelete,
  onReorderItems,
  onAddItem,
  dragHandleProps,
}: Props) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 200, tolerance: 8 },
    }),
  );

  const unchecked = items
    .filter((i) => !i.is_checked)
    .sort((a, b) => a.sort_order - b.sort_order);
  const checked = items.filter((i) => i.is_checked);

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = unchecked.findIndex((i) => i.id === active.id);
    const newIndex = unchecked.findIndex((i) => i.id === over.id);
    const reordered = arrayMove(unchecked, oldIndex, newIndex).map(
      (item, idx) => ({ ...item, sort_order: idx }),
    );

    onReorderItems([...reordered, ...checked]);

    // Persist in background
    fetch("/api/items/reorder", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: reordered.map(({ id, sort_order }) => ({ id, sort_order })),
      }),
    });
  }

  return (
    <div className="card section-card mb-3">
      <div className="card-header d-flex align-items-center gap-2 py-2">
        {dragHandleProps && (
          <span className="drag-handle" {...dragHandleProps}>
            ⠿
          </span>
        )}
        <h6
          className="mb-0 fw-semibold flex-grow-1"
          style={{ fontSize: "0.85rem" }}
        >
          {sectionName}
        </h6>
        <span
          className="badge text-secondary border"
          style={{ fontSize: "0.7rem" }}
        >
          {unchecked.length}/{items.length}
        </span>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={unchecked.map((i) => i.id)}
          strategy={verticalListSortingStrategy}
        >
          <ul className="list-group list-group-flush">
            {unchecked.map((item) => (
              <SortableItemRow
                key={item.id}
                item={item}
                onToggle={onToggle}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
            {checked.map((item) => (
              <ItemRow
                key={item.id}
                item={item}
                onToggle={onToggle}
                onEdit={onEdit}
                onDelete={onDelete}
                reserveDragSpace
              />
            ))}
          </ul>
        </SortableContext>
      </DndContext>
      <div className="card-footer bg-transparent border-top-0 p-0">
        <button
          className="card-footer__add-item-btn btn btn-link btn-sm text-muted px-3 py-2 text-decoration-none"
          onClick={onAddItem}
        >
          + Add item
        </button>
      </div>
    </div>
  );
}
