import type { InventoryUnit } from "../types/api";

const conditionStyles: Record<InventoryUnit["condition"], string> = {
  worn: "bg-slate-700 text-slate-300",
  fair: "bg-amber-900 text-amber-300",
  good: "bg-emerald-900 text-emerald-300",
  excellent: "bg-sky-900 text-sky-300",
};

interface InventoryCardProps {
  unit: InventoryUnit;
  selected: boolean;
  onSelect: (unit: InventoryUnit) => void;
}

export default function InventoryCard({ unit, selected, onSelect }: InventoryCardProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(unit)}
      className={`w-full rounded-lg border p-3 text-left transition-colors ${
        selected
          ? "border-sky-500 bg-sky-950/40"
          : "border-slate-700 bg-slate-900 hover:border-slate-500"
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="font-medium text-slate-100">
          {unit.year} {unit.make} {unit.model}
        </span>
        <span className={`rounded px-2 py-0.5 text-xs capitalize ${conditionStyles[unit.condition]}`}>
          {unit.condition}
        </span>
      </div>
      <div className="mt-1 flex items-center justify-between text-sm text-slate-400">
        <span>VIN: {unit.vin}</span>
        <span className="capitalize">{unit.color}</span>
      </div>
      <div className="mt-1 text-sm font-semibold text-slate-200">
        ${unit.cost.toLocaleString()}
      </div>
    </button>
  );
}
