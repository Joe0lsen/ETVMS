import { Search } from "lucide-react";
import type { Condition, InventoryUnit } from "../types/api";
import InventoryCard from "./InventoryCard";

const CONDITIONS: Condition[] = ["worn", "fair", "good", "excellent"];

interface InventoryListProps {
  units: InventoryUnit[];
  selectedUnit: InventoryUnit | null;
  searchTerm: string;
  onSearchTermChange: (value: string) => void;
  conditionFilter: Condition | "all";
  onConditionFilterChange: (value: Condition | "all") => void;
  onSelectUnit: (unit: InventoryUnit) => void;
}

export default function InventoryList({
  units,
  selectedUnit,
  searchTerm,
  onSearchTermChange,
  conditionFilter,
  onConditionFilterChange,
  onSelectUnit,
}: InventoryListProps) {
  const filtered = units.filter((unit) => {
    const matchesSearch =
      searchTerm.trim() === "" ||
      `${unit.make} ${unit.model}`.toLowerCase().includes(searchTerm.trim().toLowerCase());
    const matchesCondition = conditionFilter === "all" || unit.condition === conditionFilter;
    return matchesSearch && matchesCondition;
  });

  return (
    <div className="flex h-full flex-col gap-3 overflow-hidden">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search make or model..."
            value={searchTerm}
            onChange={(e) => onSearchTermChange(e.target.value)}
            className="w-full rounded-md border border-slate-700 bg-slate-900 py-2 pl-8 pr-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
          />
        </div>
        <select
          value={conditionFilter}
          onChange={(e) => onConditionFilterChange(e.target.value as Condition | "all")}
          className="rounded-md border border-slate-700 bg-slate-900 px-2 py-2 text-sm text-slate-100 capitalize focus:border-sky-500 focus:outline-none"
        >
          <option value="all">All conditions</option>
          {CONDITIONS.map((c) => (
            <option key={c} value={c} className="capitalize">
              {c}
            </option>
          ))}
        </select>
      </div>

      <div className="flex-1 space-y-2 overflow-y-auto pr-1">
        {filtered.length === 0 ? (
          <p className="mt-8 text-center text-sm text-slate-500">No units match your filters.</p>
        ) : (
          filtered.map((unit) => (
            <InventoryCard
              key={unit.id}
              unit={unit}
              selected={selectedUnit?.id === unit.id}
              onSelect={onSelectUnit}
            />
          ))
        )}
      </div>
    </div>
  );
}
