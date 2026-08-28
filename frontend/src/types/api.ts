export type Condition = "worn" | "fair" | "good" | "excellent";

export interface InventoryUnit {
  id: string;
  vin: string;
  year: number;
  make: string;
  model: string;
  color: string;
  condition: Condition;
  cost: number;
}
