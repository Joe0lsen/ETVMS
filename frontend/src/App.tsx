import { useEffect, useState } from "react";
import FinancialPanel from "./components/FinancialPanel";
import InventoryList from "./components/InventoryList";
import { getInventory } from "./services/inventoryApi";
import type { Condition, InventoryUnit } from "./types/api";

function App() {
  const [units, setUnits] = useState<InventoryUnit[]>([]);
  const [selectedUnit, setSelectedUnit] = useState<InventoryUnit | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [conditionFilter, setConditionFilter] = useState<Condition | "all">("all");
  const [loanParams, setLoanParams] = useState({ termMonths: 60, aprPercent: 6.5, downPayment: 0 });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getInventory()
      .then(setUnits)
      .catch((err: Error) => setError(err.message));
  }, []);

  return (
    <div className="flex h-screen flex-col bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 px-6 py-4">
        <h1 className="text-xl font-bold tracking-tight">ETVMS &mdash; Fleet Console</h1>
        <p className="text-sm text-slate-500">Extra-terrestrial Vehicle Management System</p>
      </header>

      {error ? (
        <div className="m-6 rounded-md border border-red-800 bg-red-950/50 p-4 text-red-300">
          Failed to load inventory: {error}
        </div>
      ) : (
        <main className="grid flex-1 grid-cols-2 gap-6 overflow-hidden p-6">
          <section className="overflow-hidden rounded-lg border border-slate-800 p-4">
            <InventoryList
              units={units}
              selectedUnit={selectedUnit}
              searchTerm={searchTerm}
              onSearchTermChange={setSearchTerm}
              conditionFilter={conditionFilter}
              onConditionFilterChange={setConditionFilter}
              onSelectUnit={setSelectedUnit}
            />
          </section>
          <section className="overflow-hidden rounded-lg border border-slate-800 p-4">
            <FinancialPanel unit={selectedUnit} loanParams={loanParams} onLoanParamsChange={setLoanParams} />
          </section>
        </main>
      )}
    </div>
  );
}

export default App;
