export interface Section {
  id: number;
  name: string;
  sort_order: number;
}

export interface Item {
  id: number;
  name: string;
  section_id: number | null;
  section_name: string | null;
  estimated_price: number;
  is_recurring: boolean;
  is_checked: boolean;
  quantity: number;
  unit: string;
  sort_order: number;
}

export interface NewItemPayload {
  name: string;
  section_id: number | null;
  estimated_price: number;
  is_recurring: boolean;
  quantity: number;
  unit: string;
}
