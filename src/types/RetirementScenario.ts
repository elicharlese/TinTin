export type RetirementScenarioInputs = {
  currentSavings: number
  monthlySavings: number
  currentAge: number
  retirementAge: number
  expectedReturn: number
  inflationRate: number
  targetAmount: number
}

export type RetirementScenarioResults = {
  yearsToRetirement: number
  finalAmount: number
  totalContributions: number
  totalGrowth: number
  monthlyGRASS: number
  isAchievable: boolean
}

export type RetirementScenario = {
  id: string
  name: string
  createdAt: string
  inputs: RetirementScenarioInputs
  results: RetirementScenarioResults
}
