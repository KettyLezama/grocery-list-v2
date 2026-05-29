"use client";

import { Item } from "@/lib/types";

interface Props {
  items: Item[];
}

export default function BudgetTracker({ items }: Props) {
  const unchecked = items.filter((i) => !i.is_checked);
  const checked = items.filter((i) => i.is_checked);

  const remaining = unchecked.reduce(
    (sum, i) => sum + i.estimated_price * i.quantity,
    0
  );
  const spent = checked.reduce(
    (sum, i) => sum + i.estimated_price * i.quantity,
    0
  );
  const total = remaining + spent;

  return (
    <div className="budget-bar bg-dark text-white py-2 px-3">
      <div className="container d-flex justify-content-between align-items-center flex-wrap gap-2">
        <span className="fw-bold fs-5">🛒 Grocery List</span>
        <div className="d-flex gap-4">
          <div className="text-center">
            <div className="small text-secondary">In Cart</div>
            <div className="fw-semibold text-success">${spent.toFixed(2)}</div>
          </div>
          <div className="text-center">
            <div className="small text-secondary">Remaining</div>
            <div className="fw-semibold text-warning">${remaining.toFixed(2)}</div>
          </div>
          <div className="text-center">
            <div className="small text-secondary">Est. Total</div>
            <div className="fw-semibold">${total.toFixed(2)}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
