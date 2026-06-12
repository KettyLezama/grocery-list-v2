"use client";

import { useState } from "react";
import { Section } from "@/lib/types";
import PencilIcon from "../assets/PencilIcon";

interface Props {
  sections: Section[];
  onAdd: (name: string) => Promise<void>;
  onEdit: (id: number, name: string) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
  onClose: () => void;
}

export default function ManageSectionsModal({
  sections,
  onAdd,
  onEdit,
  onDelete,
  onClose,
}: Props) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingName, setEditingName] = useState("");
  const [newName, setNewName] = useState("");
  const [saving, setSaving] = useState(false);

  function startEdit(section: Section) {
    setEditingId(section.id);
    setEditingName(section.name);
  }

  async function saveEdit(id: number) {
    if (!editingName.trim()) return;
    setSaving(true);
    await onEdit(id, editingName.trim());
    setSaving(false);
    setEditingId(null);
    setEditingName("");
  }

  async function handleDelete(section: Section) {
    if (
      !confirm(
        `Delete "${section.name}"? Items in this section will be moved to Other.`,
      )
    )
      return;
    await onDelete(section.id);
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim()) return;
    setSaving(true);
    await onAdd(newName.trim());
    setSaving(false);
    setNewName("");
  }

  return (
    <div
      className="modal d-block"
      style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">Manage Sections</h5>
            <button type="button" className="btn-close" onClick={onClose} />
          </div>
          <div className="modal-body p-0">
            <ul className="list-group list-group-flush">
              {sections.map((section) => (
                <li
                  key={section.id}
                  className="list-group-item d-flex align-items-center gap-2 py-2"
                >
                  {editingId === section.id ? (
                    <>
                      <input
                        type="text"
                        className="form-control form-control-sm flex-grow-1"
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") saveEdit(section.id);
                          if (e.key === "Escape") setEditingId(null);
                        }}
                        autoFocus
                      />
                      <button
                        className="btn btn-sm btn-primary"
                        onClick={() => saveEdit(section.id)}
                        disabled={!editingName.trim() || saving}
                      >
                        Save
                      </button>
                      <button
                        className="btn btn-sm btn-secondary"
                        onClick={() => setEditingId(null)}
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <span className="flex-grow-1">{section.name}</span>
                      <button
                        className="edit-button btn btn-link btn-sm text-secondary p-0"
                        onClick={() => startEdit(section)}
                        title="Rename section"
                      >
                        <PencilIcon />
                      </button>
                      <button
                        className="delete-button btn btn-sm p-0"
                        onClick={() => handleDelete(section)}
                        title="Delete section"
                      >
                        ✕
                      </button>
                    </>
                  )}
                </li>
              ))}
            </ul>

            <form onSubmit={handleAdd} className="p-3 border-top">
              <label className="form-label fw-semibold">Add new section</label>
              <div className="input-group">
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. Deli"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                />
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={!newName.trim() || saving}
                >
                  Add
                </button>
              </div>
            </form>
          </div>
          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
