import { Orbit } from "lucide-react";
import type { InventoryUnit } from "../types/api";

interface WireframeDisplayProps {
  unit: InventoryUnit;
}

export default function WireframeDisplay({ unit }: WireframeDisplayProps) {
  return (
    <div className="flex h-48 flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-slate-600 bg-slate-900/50 text-slate-400">
      <Orbit className="h-10 w-10 animate-pulse" />
      <p className="font-mono text-sm">
        [ WIREFRAME DISPLAY AREA FOR VIN: {unit.vin} ]
      </p>
    </div>
  );
}
