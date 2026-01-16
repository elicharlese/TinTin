"use client"

import React, { useState, useEffect, useMemo } from "react"
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "@/components/ui/resizable"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  TrendingDown,
  BarChart3,
  Upload,
  Play,
  Pause,
  Settings,
  AlertTriangle,
  CheckCircle,
  XCircle,
  RefreshCw
} from "lucide-react"
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ComposedChart
} from "recharts"
import { LandingNav } from "@/components/landing/landing-nav"
import { useTheme } from "next-themes"

// Mock data for demonstration
const generateMockData = () => {
  const data = []
  const basePrice = 50000
  let currentPrice = basePrice

  for (let i = 0; i < 100; i++) {
    const change = (Math.random() - 0.5) * 1000
    currentPrice += change

    // Calculate technical indicators
    const sma20 = i >= 20 ? data.slice(-20).reduce((sum, d) => sum + d.close, 0) / 20 : currentPrice
    const sma50 = i >= 50 ? data.slice(-50).reduce((sum, d) => sum + d.close, 0) / 50 : currentPrice
    const ema12 = i === 0 ? currentPrice : (currentPrice * 0.1538) + (data[i-1]?.ema12 || currentPrice) * 0.8462
    const ema26 = i === 0 ? currentPrice : (currentPrice * 0.0741) + (data[i-1]?.ema26 || currentPrice) * 0.9259
    const macd = ema12 - ema26
    const signal = i >= 9 ? data.slice(-9).reduce((sum, d) => sum + d.macd, 0) / 9 : macd

    // Simple RSI calculation (simplified)
    const gains = i > 0 ? Math.max(0, currentPrice - data[i-1].close) : 0
    const losses = i > 0 ? Math.max(0, data[i-1].close - currentPrice) : 0
    const avgGain = i === 0 ? gains : (data[i-1].avgGain * 13 + gains) / 14
    const avgLoss = i === 0 ? losses : (data[i-1].avgLoss * 13 + losses) / 14
    const rs = avgLoss === 0 ? 100 : avgGain / avgLoss
    const rsi = 100 - (100 / (1 + rs))

    // Bollinger Bands
    const sma20ForBB = sma20
    const stdDev = Math.sqrt(data.slice(-20).reduce((sum, d) => sum + Math.pow(d.close - sma20ForBB, 2), 0) / 20) || 1
    const upperBB = sma20ForBB + (stdDev * 2)
    const lowerBB = sma20ForBB - (stdDev * 2)

    data.push({
      time: new Date(Date.now() - (100 - i) * 3600000).toISOString(),
      open: currentPrice - change/2,
      high: currentPrice + Math.random() * 500,
      low: currentPrice - Math.random() * 500,
      close: currentPrice,
      volume: Math.floor(Math.random() * 1000000) + 500000,
      sma20,
      sma50,
      ema12,
      ema26,
      macd,
      signal,
      rsi,
      upperBB,
      lowerBB
    })
  }

  return data
}

const mockInvestments = {
  cefi: [
    { id: "1", name: "Apple Inc.", symbol: "AAPL", quantity: 50, currentValue: 18750, pnl: 1250, pnlPercent: 7.14, allocation: 15.2 },
    { id: "2", name: "Microsoft Corp.", symbol: "MSFT", quantity: 25, currentValue: 15625, pnl: -375, pnlPercent: -2.34, allocation: 12.7 },
    { id: "3", name: "Tesla Inc.", symbol: "TSLA", quantity: 30, currentValue: 11250, pnl: 2250, pnlPercent: 25.0, allocation: 9.1 },
    { id: "4", name: "Amazon.com Inc.", symbol: "AMZN", quantity: 15, currentValue: 9375, pnl: 1875, pnlPercent: 25.0, allocation: 7.6 },
  ],
  defi: [
    { id: "5", name: "Ethereum", symbol: "ETH", quantity: 2.5, currentValue: 6250, pnl: 1250, pnlPercent: 25.0, allocation: 5.1 },
    { id: "6", name: "Uniswap", symbol: "UNI", quantity: 500, currentValue: 2500, pnl: 500, pnlPercent: 25.0, allocation: 2.0 },
    { id: "7", name: "Chainlink", symbol: "LINK", quantity: 200, currentValue: 3000, pnl: 600, pnlPercent: 25.0, allocation: 2.4 },
    { id: "8", name: "Aave", symbol: "AAVE", quantity: 10, currentValue: 1250, pnl: 250, pnlPercent: 25.0, allocation: 1.0 },
  ]
}

export default function InvestmentsPage() {
  const { theme } = useTheme()
  const [isPanelCollapsed, setIsPanelCollapsed] = useState(false)
  const [selectedTimeframe, setSelectedTimeframe] = useState("1D")
  const [selectedIndicators, setSelectedIndicators] = useState(["sma20", "sma50", "rsi", "macd"])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [chartData, setChartData] = useState<any[]>([])
  const [activeTab, setActiveTab] = useState("cefi")

  useEffect(() => {
    loadChartData()
  }, [selectedTimeframe])

  const loadChartData = async () => {
    setIsLoading(true)
    setError(null)

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      const data = generateMockData()
      setChartData(data)
    } catch (err) {
      setError("Failed to load chart data")
    } finally {
      setIsLoading(false)
    }
  }

  const toggleIndicator = (indicator: string) => {
    setSelectedIndicators(prev =>
      prev.includes(indicator)
        ? prev.filter(i => i !== indicator)
        : [...prev, indicator]
    )
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value)
  }

  const formatPercent = (value: number) => {
    return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`
  }

  const totalPortfolioValue = useMemo(() => {
    return [...mockInvestments.cefi, ...mockInvestments.defi]
      .reduce((sum, inv) => sum + inv.currentValue, 0)
  }, [])

  const totalPnL = useMemo(() => {
    return [...mockInvestments.cefi, ...mockInvestments.defi]
      .reduce((sum, inv) => sum + inv.pnl, 0)
  }, [])

  const totalPnLPercent = useMemo(() => {
    const totalCost = totalPortfolioValue - totalPnL
    return totalCost > 0 ? (totalPnL / totalCost) * 100 : 0
  }, [totalPortfolioValue, totalPnL])

  return (
    <div className="min-h-screen bg-background">
      <LandingNav className="sticky top-0 z-40 border-b border-white/10 bg-background/80 backdrop-blur-xl" />

      <div className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold">Advanced Investment Analysis</h1>
            <p className="text-muted-foreground">Professional-grade financial charts with technical indicators</p>
          </div>
          <div className="flex items-center gap-4">
            <Select value={selectedTimeframe} onValueChange={setSelectedTimeframe}>
              <SelectTrigger className="w-24">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1H">1H</SelectItem>
                <SelectItem value="4H">4H</SelectItem>
                <SelectItem value="1D">1D</SelectItem>
                <SelectItem value="1W">1W</SelectItem>
                <SelectItem value="1M">1M</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm">
              <Upload className="mr-2 h-4 w-4" />
              Upload Script
            </Button>
            <Button variant="outline" size="sm">
              <Settings className="mr-2 h-4 w-4" />
              Indicators
            </Button>
          </div>
        </div>

        <ResizablePanelGroup direction="horizontal" className="min-h-[600px] rounded-lg border">
          {/* Main Chart Panel */}
          <ResizablePanel defaultSize={75} minSize={50}>
            <div className="h-full p-4">
              <Card className="h-full">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <BarChart3 className="h-5 w-5" />
                        BTC/USD Advanced Chart
                      </CardTitle>
                      <CardDescription>
                        Real-time price data with technical indicators
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-green-600">
                        <div className="w-2 h-2 bg-green-600 rounded-full mr-2 animate-pulse" />
                        Live
                      </Badge>
                      <Button variant="ghost" size="sm" onClick={loadChartData} disabled={isLoading}>
                        <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="h-[calc(100%-80px)]">
                  {error ? (
                    <Alert>
                      <AlertTriangle className="h-4 w-4" />
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  ) : isLoading ? (
                    <div className="space-y-4">
                      <Skeleton className="h-8 w-48" />
                      <Skeleton className="h-64 w-full" />
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {/* Main Price Chart */}
                      <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                          <ComposedChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis
                              dataKey="time"
                              tickFormatter={(value) => new Date(value).toLocaleTimeString()}
                            />
                            <YAxis domain={['dataMin - 1000', 'dataMax + 1000']} />
                            <Tooltip
                              labelFormatter={(value) => new Date(value).toLocaleString()}
                              formatter={(value: any, name: string) => [
                                typeof value === 'number' ? formatCurrency(value) : value,
                                name
                              ]}
                            />
                            <Legend />
                            <Area
                              type="monotone"
                              dataKey="close"
                              stroke="#8884d8"
                              fill="url(#colorPrice)"
                              name="Price"
                            />
                            {selectedIndicators.includes('sma20') && (
                              <Line
                                type="monotone"
                                dataKey="sma20"
                                stroke="#ff7300"
                                strokeWidth={2}
                                dot={false}
                                name="SMA 20"
                              />
                            )}
                            {selectedIndicators.includes('sma50') && (
                              <Line
                                type="monotone"
                                dataKey="sma50"
                                stroke="#00ff00"
                                strokeWidth={2}
                                dot={false}
                                name="SMA 50"
                              />
                            )}
                            <defs>
                              <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#8884d8" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="#8884d8" stopOpacity={0}/>
                              </linearGradient>
                            </defs>
                          </ComposedChart>
                        </ResponsiveContainer>
                      </div>

                      {/* Technical Indicators */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {selectedIndicators.includes('rsi') && (
                          <Card>
                            <CardHeader className="pb-2">
                              <CardTitle className="text-sm">RSI (Relative Strength Index)</CardTitle>
                            </CardHeader>
                            <CardContent className="h-32">
                              <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={chartData}>
                                  <XAxis dataKey="time" hide />
                                  <YAxis domain={[0, 100]} />
                                  <Line
                                    type="monotone"
                                    dataKey="rsi"
                                    stroke="#ff4444"
                                    strokeWidth={1}
                                    dot={false}
                                  />
                                  <Line
                                    type="monotone"
                                    data={{ x1: 0, y1: 70, x2: 100, y2: 70 }}
                                    stroke="#666"
                                    strokeDasharray="5 5"
                                  />
                                  <Line
                                    type="monotone"
                                    data={{ x1: 0, y1: 30, x2: 100, y2: 30 }}
                                    stroke="#666"
                                    strokeDasharray="5 5"
                                  />
                                </LineChart>
                              </ResponsiveContainer>
                            </CardContent>
                          </Card>
                        )}

                        {selectedIndicators.includes('macd') && (
                          <Card>
                            <CardHeader className="pb-2">
                              <CardTitle className="text-sm">MACD</CardTitle>
                            </CardHeader>
                            <CardContent className="h-32">
                              <ResponsiveContainer width="100%" height="100%">
                                <ComposedChart data={chartData}>
                                  <XAxis dataKey="time" hide />
                                  <YAxis />
                                  <Bar dataKey="macd" fill="#8884d8" />
                                  <Line
                                    type="monotone"
                                    dataKey="signal"
                                    stroke="#ff7300"
                                    strokeWidth={1}
                                    dot={false}
                                  />
                                </ComposedChart>
                              </ResponsiveContainer>
                            </CardContent>
                          </Card>
                        )}
                      </div>

                      {/* Indicator Controls */}
                      <div className="flex flex-wrap gap-2">
                        {[
                          { key: 'sma20', label: 'SMA 20' },
                          { key: 'sma50', label: 'SMA 50' },
                          { key: 'rsi', label: 'RSI' },
                          { key: 'macd', label: 'MACD' },
                        ].map(({ key, label }) => (
                          <Button
                            key={key}
                            variant={selectedIndicators.includes(key) ? "default" : "outline"}
                            size="sm"
                            onClick={() => toggleIndicator(key)}
                          >
                            {label}
                          </Button>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </ResizablePanel>

          <ResizableHandle withHandle />

          {/* Investments Panel */}
          <ResizablePanel
            defaultSize={25}
            minSize={20}
            maxSize={40}
            collapsible={true}
            collapsedSize={5}
            onCollapse={() => setIsPanelCollapsed(true)}
            onExpand={() => setIsPanelCollapsed(false)}
          >
            <div className="h-full p-4">
              <Card className="h-full">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <TrendingUp className="h-5 w-5" />
                      Portfolio
                    </CardTitle>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setIsPanelCollapsed(!isPanelCollapsed)}
                    >
                      {isPanelCollapsed ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                    </Button>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <div className="text-muted-foreground">Total Value</div>
                      <div className="font-semibold">{formatCurrency(totalPortfolioValue)}</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Total P&L</div>
                      <div className={`font-semibold ${totalPnL >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {formatCurrency(totalPnL)} ({formatPercent(totalPnLPercent)})
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="h-[calc(100%-120px)]">
                  <Tabs value={activeTab} onValueChange={setActiveTab}>
                    <TabsList className="grid w-full grid-cols-2">
                      <TabsTrigger value="cefi">CeFi</TabsTrigger>
                      <TabsTrigger value="defi">DeFi</TabsTrigger>
                    </TabsList>
                    <TabsContent value="cefi" className="mt-4">
                      <ScrollArea className="h-96">
                        <div className="space-y-3">
                          {mockInvestments.cefi.map((investment) => (
                            <div key={investment.id} className="flex items-center justify-between p-3 rounded-lg border">
                              <div className="flex-1">
                                <div className="font-medium">{investment.name}</div>
                                <div className="text-sm text-muted-foreground">
                                  {investment.quantity} shares • {investment.symbol}
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="font-medium">{formatCurrency(investment.currentValue)}</div>
                                <div className={`text-sm ${investment.pnl >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                  {formatCurrency(investment.pnl)} ({formatPercent(investment.pnlPercent)})
                                </div>
                                <div className="text-xs text-muted-foreground">
                                  {investment.allocation}% allocation
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </ScrollArea>
                    </TabsContent>
                    <TabsContent value="defi" className="mt-4">
                      <ScrollArea className="h-96">
                        <div className="space-y-3">
                          {mockInvestments.defi.map((investment) => (
                            <div key={investment.id} className="flex items-center justify-between p-3 rounded-lg border">
                              <div className="flex-1">
                                <div className="font-medium">{investment.name}</div>
                                <div className="text-sm text-muted-foreground">
                                  {investment.quantity} tokens • {investment.symbol}
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="font-medium">{formatCurrency(investment.currentValue)}</div>
                                <div className={`text-sm ${investment.pnl >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                  {formatCurrency(investment.pnl)} ({formatPercent(investment.pnlPercent)})
                                </div>
                                <div className="text-xs text-muted-foreground">
                                  {investment.allocation}% allocation
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </ScrollArea>
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>
            </div>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
    </div>
  )
}