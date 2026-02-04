"use client"

import { useState } from "react"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useCashflowData } from "@/hooks/use-cashflow-data"
import { calculateBollingerBands, DEFAULT_BOLLINGER_PARAMS, validateBollingerParams } from "@/lib/utils/bollinger-bands"
import { Settings, TrendingUp, TrendingDown } from "lucide-react"

interface CashflowChartWithBollingerProps {
  className?: string
}

export function CashflowChartWithBollingerBands({ className }: CashflowChartWithBollingerProps) {
  const [period, setPeriod] = useState(DEFAULT_BOLLINGER_PARAMS.period)
  const [multiplier, setMultiplier] = useState(DEFAULT_BOLLINGER_PARAMS.multiplier)
  const [showSettings, setShowSettings] = useState(false)

  const { data: cashflowData, isLoading, error } = useCashflowData(60) // Get 60 days of data

  // Calculate Bollinger Bands
  const bandsResult = calculateBollingerBands(
    cashflowData.map(d => ({ date: d.date, value: d.cashflow })),
    period,
    multiplier
  )

  // Combine data for chart
  const chartData = bandsResult.data.map((band, index) => ({
    date: new Date(band.date).toLocaleDateString(),
    cashflow: band.value,
    upper: band.upper,
    lower: band.lower,
    sma: band.sma,
    income: cashflowData[index]?.income || 0,
    expense: cashflowData[index]?.expense || 0
  }))

  const handlePeriodChange = (value: string) => {
    const num = parseInt(value)
    if (!isNaN(num) && validateBollingerParams(num, multiplier)) {
      setPeriod(num)
    }
  }

  const handleMultiplierChange = (value: string) => {
    const num = parseFloat(value)
    if (!isNaN(num) && validateBollingerParams(period, num)) {
      setMultiplier(num)
    }
  }

  if (error) {
    return (
      <Card className={className}>
        <CardContent className="p-6">
          <div className="text-center text-muted-foreground">
            Failed to load cashflow data: {error}
          </div>
        </CardContent>
      </Card>
    )
  }

  if (isLoading) {
    return (
      <Card className={className}>
        <CardContent className="p-6">
          <div className="text-center text-muted-foreground">
            Loading cashflow data...
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Cashflow with Bollinger Bands
          </CardTitle>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowSettings(!showSettings)}
          >
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </Button>
        </div>

        {showSettings && (
          <div className="grid grid-cols-2 gap-4 mt-4 p-4 border rounded-md bg-muted/50">
            <div>
              <Label htmlFor="period">Period (days)</Label>
              <Input
                id="period"
                type="number"
                value={period}
                onChange={(e) => handlePeriodChange(e.target.value)}
                min="2"
                max="50"
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="multiplier">Multiplier</Label>
              <Input
                id="multiplier"
                type="number"
                step="0.1"
                value={multiplier}
                onChange={(e) => handleMultiplierChange(e.target.value)}
                min="0.5"
                max="5"
                className="mt-1"
              />
            </div>
          </div>
        )}

        <div className="text-sm text-muted-foreground">
          Volatility: {(bandsResult.volatility * 100).toFixed(2)}% |
          Period: {period} days |
          Multiplier: {multiplier}x
        </div>
      </CardHeader>

      <CardContent className="pb-8">
        <div className="h-[400px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 12 }}
                interval="preserveStartEnd"
              />
              <YAxis
                tick={{ fontSize: 12 }}
                tickFormatter={(value) => `$${value.toLocaleString()}`}
              />
              <Tooltip
                formatter={(value?: number | string, name?: string) => {
                  const numeric = typeof value === 'number' ? value : Number(value ?? 0)
                  const label = name === 'cashflow' ? 'Cashflow'
                    : name === 'upper' ? 'Upper Band'
                    : name === 'lower' ? 'Lower Band'
                    : name === 'sma' ? 'SMA'
                    : name ?? ''
                  return [`$${numeric.toLocaleString()}`, label]
                }}
                labelFormatter={(label) => `Date: ${label}`}
              />
              <Legend />

              {/* Bollinger Bands */}
              <Line
                type="monotone"
                dataKey="upper"
                stroke="#ef4444"
                strokeWidth={1}
                strokeDasharray="5 5"
                dot={false}
                name="Upper Band"
              />
              <Line
                type="monotone"
                dataKey="lower"
                stroke="#ef4444"
                strokeWidth={1}
                strokeDasharray="5 5"
                dot={false}
                name="Lower Band"
              />

              {/* Moving Average */}
              <Line
                type="monotone"
                dataKey="sma"
                stroke="#f59e0b"
                strokeWidth={2}
                dot={false}
                name="SMA"
              />

              {/* Cashflow Line */}
              <Line
                type="monotone"
                dataKey="cashflow"
                stroke="#2563eb"
                strokeWidth={2}
                dot={{ r: 3 }}
                name="Cashflow"
              />

              {/* Zero reference line */}
              <ReferenceLine y={0} stroke="#6b7280" strokeDasharray="2 2" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {chartData.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            Not enough data to calculate Bollinger Bands. Need at least {period} days of data.
          </div>
        )}
      </CardContent>
    </Card>
  )
}