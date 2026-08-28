import { Rocket } from "lucide-react";
import type { InventoryUnit } from "../types/api";
import {
  calculateAmortization,
  calculateTotalCostOfOwnership,
  roundCurrency,
} from "../utils/financeMath";
import WireframeDisplay from "./WireframeDisplay";

interface LoanParams {
  termMonths: number;
  aprPercent: number;
  downPayment: number;
}

interface FinancialPanelProps {
  unit: InventoryUnit | null;
  loanParams: LoanParams;
  onLoanParamsChange: (params: LoanParams) => void;
}

export default function FinancialPanel({ unit, loanParams, onLoanParamsChange }: FinancialPanelProps) {
  if (!unit) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 text-slate-500">
        <Rocket className="h-10 w-10" />
        <p>Select a unit from the fleet to configure financing.</p>
      </div>
    );
  }

  const principal = Math.max(unit.cost - loanParams.downPayment, 0);
  const amortization = calculateAmortization(principal, loanParams.aprPercent, loanParams.termMonths);
  const tco = calculateTotalCostOfOwnership(unit.cost, loanParams.downPayment, amortization);

  return (
    <div className="flex h-full flex-col gap-4 overflow-y-auto pr-1">
      <div>
        <h2 className="text-lg font-semibold text-slate-100">
          {unit.year} {unit.make} {unit.model}
        </h2>
        <p className="text-sm text-slate-400">
          VIN {unit.vin} &middot; {unit.color} &middot; {unit.condition}
        </p>
      </div>

      <WireframeDisplay unit={unit} />

      <div className="grid grid-cols-3 gap-3">
        <label className="flex flex-col gap-1 text-xs text-slate-400">
          Term (months)
          <input
            type="number"
            min={1}
            value={loanParams.termMonths}
            onChange={(e) =>
              onLoanParamsChange({ ...loanParams, termMonths: Number(e.target.value) || 1 })
            }
            className="rounded-md border border-slate-700 bg-slate-900 px-2 py-1.5 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs text-slate-400">
          APR (%)
          <input
            type="number"
            min={0}
            step={0.1}
            value={loanParams.aprPercent}
            onChange={(e) =>
              onLoanParamsChange({ ...loanParams, aprPercent: Number(e.target.value) || 0 })
            }
            className="rounded-md border border-slate-700 bg-slate-900 px-2 py-1.5 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs text-slate-400">
          Down payment ($)
          <input
            type="number"
            min={0}
            value={loanParams.downPayment}
            onChange={(e) =>
              onLoanParamsChange({ ...loanParams, downPayment: Number(e.target.value) || 0 })
            }
            className="rounded-md border border-slate-700 bg-slate-900 px-2 py-1.5 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
          />
        </label>
      </div>

      <div className="rounded-lg border border-slate-700 bg-slate-900 p-4">
        <div className="flex items-baseline justify-between">
          <span className="text-sm text-slate-400">Monthly payment</span>
          <span className="text-2xl font-bold text-sky-400">
            ${roundCurrency(amortization.monthlyPayment).toLocaleString()}
          </span>
        </div>
        <dl className="mt-3 space-y-1 text-sm">
          <div className="flex justify-between">
            <dt className="text-slate-400">Total interest paid</dt>
            <dd className="text-slate-200">${roundCurrency(amortization.totalInterest).toLocaleString()}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-slate-400">Upfront cash total</dt>
            <dd className="text-slate-200">${roundCurrency(tco.upfrontCashTotal).toLocaleString()}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-slate-400">Total financing payments</dt>
            <dd className="text-slate-200">${roundCurrency(tco.totalFinancingPayments).toLocaleString()}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
