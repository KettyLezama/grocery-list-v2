"use client";

import { useState, useEffect, useCallback } from "react";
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
import { Item, Section, NewItemPayload } from "@/lib/types";
import BudgetTracker from "./BudgetTracker";
import SectionGroup from "./SectionGroup";
import AddItemModal from "./AddItemModal";
import ManageSectionsModal from "./ManageSectionsModal";

// Sortable wrapper for a section card
function SortableSectionGroup({
  section,
  items,
  onToggle,
  onEdit,
  onDelete,
  onReorderItems,
  onAddItem,
}: {
  section: Section;
  items: Item[];
  onToggle: (id: number, checked: boolean) => void;
  onEdit: (item: Item) => void;
  onDelete: (id: number) => void;
  onReorderItems: (reordered: Item[]) => void;
  onAddItem: () => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: section.id });

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.6 : 1,
        position: "relative",
        zIndex: isDragging ? 10 : 0,
      }}
    >
      <SectionGroup
        sectionName={section.name}
        items={items}
        onToggle={onToggle}
        onEdit={onEdit}
        onDelete={onDelete}
        onReorderItems={onReorderItems}
        onAddItem={onAddItem}
        dragHandleProps={{ ...attributes, ...listeners }}
      />
    </div>
  );
}

export default function ShoppingList() {
  const [items, setItems] = useState<Item[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [showItemModal, setShowItemModal] = useState(false);
  const [editingItem, setEditingItem] = useState<Item | undefined>(undefined);
  const [defaultSectionId, setDefaultSectionId] = useState<number | null>(null);
  const [showSectionsModal, setShowSectionsModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [resetting, setResetting] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } })
  );

  const fetchData = useCallback(async () => {
    const [itemsRes, sectionsRes] = await Promise.all([
      fetch("/api/items"),
      fetch("/api/sections"),
    ]);
    const [itemsData, sectionsData] = await Promise.all([
      itemsRes.json(),
      sectionsRes.json(),
    ]);
    setItems(itemsData);
    setSections(sectionsData);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  function openAddModal(sectionId?: number | null) {
    setEditingItem(undefined);
    setDefaultSectionId(sectionId ?? null);
    setShowItemModal(true);
  }

  function openEditModal(item: Item) {
    setEditingItem(item);
    setDefaultSectionId(null);
    setShowItemModal(true);
  }

  async function handleAdd(payload: NewItemPayload) {
    const res = await fetch("/api/items", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const newItem: Item = await res.json();
    setItems((prev) => [...prev, newItem]);
  }

  async function handleEdit(id: number, payload: NewItemPayload) {
    const res = await fetch(`/api/items/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const updated: Item = await res.json();
    setItems((prev) => prev.map((i) => (i.id === id ? updated : i)));
  }

  async function handleToggle(id: number, checked: boolean) {
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, is_checked: checked } : i))
    );
    await fetch(`/api/items/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_checked: checked }),
    });
  }

  async function handleDelete(id: number) {
    setItems((prev) => prev.filter((i) => i.id !== id));
    await fetch(`/api/items/${id}`, { method: "DELETE" });
  }

  async function handleNewTrip() {
    if (
      !confirm(
        "Start a new shopping trip?\n\nThis will keep only your recurring items (unchecked) and remove everything else."
      )
    )
      return;
    setResetting(true);
    await fetch("/api/items/reset", { method: "POST" });
    await fetchData();
    setResetting(false);
  }

  async function handleAddSection(name: string) {
    const res = await fetch("/api/sections", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    const newSection: Section = await res.json();
    setSections((prev) => [...prev, newSection]);
  }

  async function handleEditSection(id: number, name: string) {
    const res = await fetch(`/api/sections/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    const updated: Section = await res.json();
    setSections((prev) => prev.map((s) => (s.id === id ? updated : s)));
  }

  async function handleDeleteSection(id: number) {
    await fetch(`/api/sections/${id}`, { method: "DELETE" });
    setSections((prev) => prev.filter((s) => s.id !== id));
    setItems((prev) =>
      prev.map((i) =>
        i.section_id === id ? { ...i, section_id: null, section_name: null } : i
      )
    );
  }

  // Optimistic update when items within a section are reordered
  function handleReorderItems(sectionId: number | null, reordered: Item[]) {
    setItems((prev) => [
      ...prev.filter((i) => i.section_id !== sectionId),
      ...reordered,
    ]);
  }

  // Section drag-and-drop
  function handleSectionDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = sections.findIndex((s) => s.id === active.id);
    const newIndex = sections.findIndex((s) => s.id === over.id);
    const reordered = arrayMove(sections, oldIndex, newIndex).map(
      (s, idx) => ({ ...s, sort_order: idx })
    );

    setSections(reordered);

    // Persist in background
    fetch("/api/sections/reorder", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sections: reordered.map(({ id, sort_order }) => ({ id, sort_order })),
      }),
    });
  }

  const grouped = sections
    .map((section) => ({
      section,
      items: items.filter((i) => i.section_id === section.id),
    }))
    .filter((g) => g.items.length > 0);

  const unsectioned = items.filter((i) => i.section_id === null);
  const checkedCount = items.filter((i) => i.is_checked).length;

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading…</span>
        </div>
      </div>
    );
  }

  return (
    <>
      <BudgetTracker items={items} />

      <div className="container py-4" style={{ maxWidth: 680 }}>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div className="text-muted small">
            {checkedCount > 0
              ? `${checkedCount} of ${items.length} items in cart`
              : `${items.length} item${items.length !== 1 ? "s" : ""}`}
          </div>
          <div className="d-flex gap-2">
            <button
              className="btn btn-outline-secondary btn-sm"
              onClick={() => setShowSectionsModal(true)}
            >
              Sections
            </button>
            <button
              className="btn btn-outline-secondary btn-sm"
              onClick={handleNewTrip}
              disabled={resetting}
            >
              {resetting ? "Resetting…" : "New Trip"}
            </button>
            <button className="btn btn-primary btn-sm" onClick={() => openAddModal()}>
              + Add Item
            </button>
          </div>
        </div>

        {items.length === 0 ? (
          <div className="text-center py-5 text-muted">
            <p className="fs-5">Your list is empty.</p>
            <p>
              Click <strong>+ Add Item</strong> to get started.
            </p>
          </div>
        ) : (
          <>
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleSectionDragEnd}
            >
              <SortableContext
                items={grouped.map((g) => g.section.id)}
                strategy={verticalListSortingStrategy}
              >
                {grouped.map(({ section, items: sectionItems }) => (
                  <SortableSectionGroup
                    key={section.id}
                    section={section}
                    items={sectionItems}
                    onToggle={handleToggle}
                    onEdit={openEditModal}
                    onDelete={handleDelete}
                    onReorderItems={(reordered) =>
                      handleReorderItems(section.id, reordered)
                    }
                    onAddItem={() => openAddModal(section.id)}
                  />
                ))}
              </SortableContext>
            </DndContext>

            {unsectioned.length > 0 && (
              <SectionGroup
                sectionName="Other"
                items={unsectioned}
                onToggle={handleToggle}
                onEdit={openEditModal}
                onDelete={handleDelete}
                onReorderItems={(reordered) =>
                  handleReorderItems(null, reordered)
                }
                onAddItem={() => openAddModal(null)}
              />
            )}
          </>
        )}
      </div>

      {showItemModal && (
        <AddItemModal
          sections={sections}
          editItem={editingItem}
          defaultSectionId={defaultSectionId}
          onAdd={handleAdd}
          onEdit={handleEdit}
          onClose={() => setShowItemModal(false)}
        />
      )}

      {showSectionsModal && (
        <ManageSectionsModal
          sections={sections}
          onAdd={handleAddSection}
          onEdit={handleEditSection}
          onDelete={handleDeleteSection}
          onClose={() => setShowSectionsModal(false)}
        />
      )}
    </>
  );
}
