"use client"

import React, { useState, useMemo, useRef } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/components/ui/use-toast"
import {
  Calculator,
  Target,
  TrendingUp,
  PiggyBank,
  Calendar,
  DollarSign,
  AlertTriangle,
  CheckCircle
} from "lucide-react"

interface CalculatorInputs {
  currentSavings: number
  monthlySavings: number
  currentAge: number
  retirementAge: number
  expectedReturn: number
  inflationRate: number
  targetAmount: number
}

interface CalculatorResults {
  yearsToRetirement: number
  finalAmount: number
  totalContributions: number
  totalGrowth: number
  monthlyGRASS: number
  isAchievable: boolean
}

export function RetirementCalculator() {
  const chartRef = useRef<HTMLDivElement | null>(null)
  const resultsRef = useRef<HTMLDivElement | null>(null)
  const { toast } = useToast()
  const [inputs, setInputs] = useState<CalculatorInputs>({
    currentSavings: 50000,
    monthlySavings: 2000,
    currentAge: 30,
    retirementAge: 50,
    expectedReturn: 7,
    inflationRate: 3,
    targetAmount: 2200000
  })

  const results = useMemo((): CalculatorResults => {
    const years = inputs.retirementAge - inputs.currentAge
    const months = years * 12

    if (years <= 0) {
      return {
        yearsToRetirement: 0,
        finalAmount: inputs.currentSavings,
        totalContributions: 0,
        totalGrowth: 0,
        monthlyGRASS: 0,
        isAchievable: true
      }
    }

    const monthlyReturn = inputs.expectedReturn / 100 / 12
    const monthlyInflation = inputs.inflationRate / 100 / 12

    // Calculate future value with compound interest
    let futureValue = inputs.currentSavings
    let totalContributions = 0

    for (let i = 0; i < months; i++) {
      // Add monthly savings at the beginning of the period
      futureValue += inputs.monthlySavings
      totalContributions += inputs.monthlySavings

      // Apply investment growth
      futureValue *= (1 + monthlyReturn)

      // Adjust for inflation (optional - comment out if you want nominal dollars)
      // futureValue /= (1 + monthlyInflation)
    }

    const totalGrowth = futureValue - inputs.currentSavings - totalContributions
    const yearsToRetirement = years
    const isAchievable = futureValue >= inputs.targetAmount

    // Calculate GRASS number (25x annual expenses)
    const annualExpenses = inputs.monthlySavings * 12 * 0.8 // Assuming 80% of savings goes to expenses
    const monthlyGRASS = (annualExpenses * 25) / 12

    return {
      yearsToRetirement,
      finalAmount: futureValue,
      totalContributions,
      totalGrowth,
      monthlyGRASS,
      isAchievable
    }
  }, [inputs])

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const updateInput = (field: keyof CalculatorInputs, value: number) => {
    setInputs(prev => ({ ...prev, [field]: value }))
  }

  const handleSaveScenario = () => {
    toast({
      title: "Scenario saved",
      description: `Target ${formatCurrency(inputs.targetAmount)} • Saving ${formatCurrency(inputs.monthlySavings)} monthly • ${results.yearsToRetirement} yrs to go`,
    })
  }

  const handleViewChart = () => {
    if (resultsRef.current) {
      resultsRef.current.scrollIntoView({ behavior: "smooth", block: "start" })
    }
  }

  return (
    <div className="space-y-6" ref={chartRef}>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5" />
            Early Retirement Calculator
          </CardTitle>
          <CardDescription>
            Plan your path to $2.2M retirement savings with compound growth projections
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Input Section */}
            <div className="space-y-4">
              <div>
                <Label htmlFor="currentSavings">Current Savings ($)</Label>
                <Input
                  id="currentSavings"
                  type="number"
                  value={inputs.currentSavings}
                  onChange={(e) => updateInput('currentSavings', Number(e.target.value))}
                  className="mt-1"
                />
                <Slider
                  value={[inputs.currentSavings]}
                  onValueChange={(value) => updateInput('currentSavings', value[0])}
                  max={1000000}
                  step={5000}
                  className="mt-2"
                />
              </div>

              <div>
                <Label htmlFor="monthlySavings">Monthly Savings ($)</Label>
                <Input
                  id="monthlySavings"
                  type="number"
                  value={inputs.monthlySavings}
                  onChange={(e) => updateInput('monthlySavings', Number(e.target.value))}
                  className="mt-1"
                />
                <Slider
                  value={[inputs.monthlySavings]}
                  onValueChange={(value) => updateInput('monthlySavings', value[0])}
                  max={10000}
                  step={100}
                  className="mt-2"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="currentAge">Current Age</Label>
                  <Input
                    id="currentAge"
                    type="number"
                    value={inputs.currentAge}
                    onChange={(e) => updateInput('currentAge', Number(e.target.value))}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="retirementAge">Retirement Age</Label>
                  <Input
                    id="retirementAge"
                    type="number"
                    value={inputs.retirementAge}
                    onChange={(e) => updateInput('retirementAge', Number(e.target.value))}
                    className="mt-1"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="expectedReturn">Expected Annual Return (%)</Label>
                <Input
                  id="expectedReturn"
                  type="number"
                  step="0.1"
                  value={inputs.expectedReturn}
                  onChange={(e) => updateInput('expectedReturn', Number(e.target.value))}
                  className="mt-1"
                />
                <Slider
                  value={[inputs.expectedReturn]}
                  onValueChange={(value) => updateInput('expectedReturn', value[0])}
                  min={0}
                  max={15}
                  step={0.1}
                  className="mt-2"
                />
              </div>

              <div>
                <Label htmlFor="targetAmount">Retirement Target ($)</Label>
                <Input
                  id="targetAmount"
                  type="number"
                  value={inputs.targetAmount}
                  onChange={(e) => updateInput('targetAmount', Number(e.target.value))}
                  className="mt-1"
                />
              </div>
            </div>

            {/* Results Section */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-4" ref={resultsRef}>
                <Target className="h-5 w-5" />
                <h3 className="text-lg font-semibold">Your Results</h3>
                {results.isAchievable ? (
                  <Badge className="bg-green-100 text-green-800">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Achievable
                  </Badge>
                ) : (
                  <Badge className="bg-red-100 text-red-800">
                    <AlertTriangle className="h-3 w-3 mr-1" />
                    Needs Adjustment
                  </Badge>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Card>
                  <CardContent className="pt-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-primary">
                        {results.yearsToRetirement}
                      </div>
                      <div className="text-sm text-muted-foreground">Years to Retirement</div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">
                        {formatCurrency(results.finalAmount)}
                      </div>
                      <div className="text-sm text-muted-foreground">Projected Savings</div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">
                        {formatCurrency(results.totalContributions)}
                      </div>
                      <div className="text-sm text-muted-foreground">Total Contributions</div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-purple-600">
                        {formatCurrency(results.totalGrowth)}
                      </div>
                      <div className="text-sm text-muted-foreground">Investment Growth</div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardContent className="pt-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-orange-600">
                      {formatCurrency(results.monthlyGRASS)}
                    </div>
                    <div className="text-sm text-muted-foreground">Monthly GRASS Income</div>
                    <div className="text-xs text-muted-foreground mt-1">
                      Based on 25x annual expenses (4% rule)
                    </div>
                  </div>
                </CardContent>
              </Card>

              {!results.isAchievable && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
                    <div>
                      <p className="font-medium text-yellow-800">Target Not Achievable</p>
                      <p className="text-sm text-yellow-700 mt-1">
                        Consider increasing monthly savings, delaying retirement, or adjusting your target amount.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex gap-2">
                <Button variant="outline" className="flex-1" onClick={handleSaveScenario}>
                  <PiggyBank className="h-4 w-4 mr-2" />
                  Save Scenario
                </Button>
                <Button className="flex-1" onClick={handleViewChart}>
                  <TrendingUp className="h-4 w-4 mr-2" />
                  View Chart
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}