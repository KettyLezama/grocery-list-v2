"use client";

import { useState, useEffect, useCallback } from "react";
import { Item, Section, NewItemPayload } from "@/lib/types";
import BudgetTracker from "./BudgetTracker";
import SectionGroup from "./SectionGroup";
import AddItemModal from "./AddItemModal";
import ManageSectionsModal from "./ManageSectionsModal";

export default function ShoppingList() {
  const [items, setItems] = useState<Item[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [showItemModal, setShowItemModal] = useState(false);
  const [editingItem, setEditingItem] = useState<Item | undefined>(undefined);
  const [showSectionsModal, setShowSectionsModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [resetting, setResetting] = useState(false);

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

  function openAddModal() {
    setEditingItem(undefined);
    setShowItemModal(true);
  }

  function openEditModal(item: Item) {
    setEditingItem(item);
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
        "Start a new shopping trip?\n\nThis will uncheck your recurring items and remove checked one-off items."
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
      prev.map((i) => (i.section_id === id ? { ...i, section_id: null, section_name: null } : i))
    );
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
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h4 className="mb-0">Shopping List</h4>
            {checkedCount > 0 && (
              <small className="text-muted">
                {checkedCount} of {items.length} items in cart
              </small>
            )}
          </div>
          <div className="d-flex gap-2 flex-wrap justify-content-end">
            {checkedCount > 0 && (
              <button
                className="btn btn-outline-secondary btn-sm"
                onClick={handleNewTrip}
                disabled={resetting}
              >
                {resetting ? "Resetting…" : "New Trip"}
              </button>
            )}
            <button
              className="btn btn-outline-secondary btn-sm"
              onClick={() => setShowSectionsModal(true)}
            >
              Sections
            </button>
            <button className="btn btn-primary btn-sm" onClick={openAddModal}>
              + Add Item
            </button>
          </div>
        </div>

        {items.length === 0 ? (
          <div className="text-center py-5 text-muted">
            <p className="fs-5">Your list is empty.</p>
            <p>Click <strong>+ Add Item</strong> to get started.</p>
          </div>
        ) : (
          <>
            {grouped.map(({ section, items: sectionItems }) => (
              <SectionGroup
                key={section.id}
                sectionName={section.name}
                items={sectionItems}
                onToggle={handleToggle}
                onEdit={openEditModal}
                onDelete={handleDelete}
              />
            ))}
            {unsectioned.length > 0 && (
              <SectionGroup
                sectionName="Other"
                items={unsectioned}
                onToggle={handleToggle}
                onEdit={openEditModal}
                onDelete={handleDelete}
              />
            )}
          </>
        )}
      </div>

      {showItemModal && (
        <AddItemModal
          sections={sections}
          editItem={editingItem}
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
