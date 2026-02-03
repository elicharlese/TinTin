"use client"

import { BudgetSpreadsheet } from "./budget-spreadsheet"
import { CashflowChartWithBollingerBands } from "./cashflow-chart-with-bollinger"

export function BudgetMonthly() {
  return (
    <div className="space-y-6 pb-10">
      <BudgetSpreadsheet />
      <CashflowChartWithBollingerBands />
    </div>
  )
}
