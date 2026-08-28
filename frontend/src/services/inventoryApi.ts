import type { InventoryUnit } from "../types/api";

const BASE_URL = import.meta.env.VITE_API_BASE_URL as string;

export async function getInventory(): Promise<InventoryUnit[]> {
  const res = await fetch(`${BASE_URL}/inventory`);
  if (!res.ok) throw new Error(`Failed to load inventory: ${res.status}`);
  return res.json();
}

export async function getInventoryById(id: string): Promise<InventoryUnit> {
  const res = await fetch(`${BASE_URL}/inventory/${id}`);
  if (!res.ok) throw new Error(`Failed to load unit ${id}: ${res.status}`);
  return res.json();
}
