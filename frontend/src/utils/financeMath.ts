export interface AmortizationResult {
  monthlyPayment: number;
  totalPaid: number;
  totalInterest: number;
}

export function calculateMonthlyPayment(
  principal: number,
  annualRatePercent: number,
  termMonths: number
): number {
  const monthlyRate = annualRatePercent / 100 / 12;
  if (monthlyRate === 0) return principal / termMonths;
  const factor = Math.pow(1 + monthlyRate, termMonths);
  return (principal * (monthlyRate * factor)) / (factor - 1);
}

export function calculateAmortization(
  principal: number,
  annualRatePercent: number,
  termMonths: number
): AmortizationResult {
  const monthlyPayment = calculateMonthlyPayment(principal, annualRatePercent, termMonths);
  const totalPaid = monthlyPayment * termMonths;
  return { monthlyPayment, totalPaid, totalInterest: totalPaid - principal };
}

export interface TotalCostOfOwnership {
  upfrontCashTotal: number;
  totalFinancingPayments: number;
  totalInterestPaid: number;
}

export function calculateTotalCostOfOwnership(
  cost: number,
  downPayment: number,
  amortization: AmortizationResult
): TotalCostOfOwnership {
  return {
    upfrontCashTotal: cost,
    totalFinancingPayments: downPayment + amortization.totalPaid,
    totalInterestPaid: amortization.totalInterest,
  };
}

export function roundCurrency(value: number): number {
  return Math.round(value * 100) / 100;
}
