"use client";

import { useState, SubmitEvent } from "react";
import { Section, Item, NewItemPayload } from "@/lib/types";

interface Props {
  sections: Section[];
  editItem?: Item;
  defaultSectionId?: number | null;
  onAdd: (item: NewItemPayload) => Promise<void>;
  onEdit: (id: number, item: NewItemPayload) => Promise<void>;
  onClose: () => void;
}

const UNITS = [
  "",
  "lbs",
  "oz",
  "kg",
  "g",
  "gal",
  "qt",
  "pt",
  "fl oz",
  "ct",
  "pack",
  "bunch",
  "bag",
  "box",
  "can",
  "jar",
  "bottle",
  "dozen",
  "carton",
];

export default function AddItemModal({
  sections,
  editItem,
  defaultSectionId,
  onAdd,
  onEdit,
  onClose,
}: Props) {
  const [name, setName] = useState(editItem?.name ?? "");
  const [sectionId, setSectionId] = useState<number | null>(
    editItem?.section_id ?? defaultSectionId ?? sections[0]?.id ?? null,
  );
  const [price, setPrice] = useState(
    editItem?.estimated_price != null ? String(editItem.estimated_price) : "",
  );
  const [quantity, setQuantity] = useState(String(editItem?.quantity ?? 1));
  const [unit, setUnit] = useState(editItem?.unit ?? "");
  const [isRecurring, setIsRecurring] = useState(
    editItem?.is_recurring ?? false,
  );
  const [saving, setSaving] = useState(false);

  const sortedSections = [...sections].sort((a, b) =>
    a.name.localeCompare(b.name, undefined, { sensitivity: "base" }),
  );

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    const payload: NewItemPayload = {
      name: name.trim(),
      section_id: sectionId,
      estimated_price: parseFloat(price) || 0,
      is_recurring: isRecurring,
      quantity: parseInt(quantity) || 1,
      unit,
    };
    if (editItem) {
      await onEdit(editItem.id, payload);
    } else {
      await onAdd(payload);
    }
    setSaving(false);
    onClose();
  }

  return (
    <div
      className="modal d-block"
      style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">
          <form onSubmit={handleSubmit}>
            <div className="modal-header">
              <h5 className="modal-title">
                {editItem ? "Edit Item" : "Add Item"}
              </h5>
              <button type="button" className="btn-close" onClick={onClose} />
            </div>
            <div className="modal-body">
              <div className="mb-3">
                <label className="form-label fw-semibold">Item Name *</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. Whole milk"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoFocus
                />
              </div>

              <div className="mb-3">
                <label className="form-label fw-semibold">Section</label>
                <select
                  className="form-select"
                  value={sectionId ?? ""}
                  onChange={(e) =>
                    setSectionId(e.target.value ? Number(e.target.value) : null)
                  }
                >
                  <option value="">— No Section —</option>
                  {sortedSections.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="row g-2 mb-3">
                <div className="col-4">
                  <label className="form-label fw-semibold">Quantity</label>
                  <input
                    type="number"
                    className="form-control"
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                  />
                </div>
                <div className="col-4">
                  <label className="form-label fw-semibold">Unit</label>
                  <select
                    className="form-select"
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                  >
                    {UNITS.map((u) => (
                      <option key={u} value={u}>
                        {u || "—"}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-4">
                  <label className="form-label fw-semibold">Est. Price</label>
                  <div className="input-group">
                    <span className="input-group-text">$</span>
                    <input
                      type="number"
                      className="form-control"
                      min="0"
                      step="0.01"
                      placeholder="0.00"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="form-check">
                <input
                  type="checkbox"
                  className="form-check-input"
                  id="recurring-check"
                  checked={isRecurring}
                  onChange={(e) => setIsRecurring(e.target.checked)}
                />
                <label className="form-check-label" htmlFor="recurring-check">
                  Recurring staple{" "}
                  <span className="text-muted small">
                    (stays on list each trip)
                  </span>
                </label>
              </div>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={onClose}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={!name.trim() || saving}
              >
                {saving ? "Saving…" : editItem ? "Save Changes" : "Add Item"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
