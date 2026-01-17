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
  RefreshCw,
  Edit,
  Copy,
  Trash2,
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
  ComposedChart,
} from "recharts"
import { LandingNav } from "@/components/landing/landing-nav"
import { useTheme } from "next-themes"
import { Checkbox } from "@/components/ui/checkbox"

interface InvestmentsAdvancedPageProps {
  showLandingNav?: boolean
}

const generateMockData = () => {
  const data: any[] = []
  const basePrice = 50000
  let currentPrice = basePrice

  for (let i = 0; i < 100; i++) {
    const change = (Math.random() - 0.5) * 1000
    currentPrice += change

    const sma20 = i >= 20 ? data.slice(-20).reduce((sum, d) => sum + d.close, 0) / 20 : currentPrice
    const sma50 = i >= 50 ? data.slice(-50).reduce((sum, d) => sum + d.close, 0) / 50 : currentPrice
    const ema12 = i === 0 ? currentPrice : currentPrice * 0.1538 + (data[i - 1]?.ema12 || currentPrice) * 0.8462
    const ema26 = i === 0 ? currentPrice : currentPrice * 0.0741 + (data[i - 1]?.ema26 || currentPrice) * 0.9259
    const macd = ema12 - ema26
    const signal = i >= 9 ? data.slice(-9).reduce((sum, d) => sum + d.macd, 0) / 9 : macd

    const gains = i > 0 ? Math.max(0, currentPrice - data[i - 1].close) : 0
    const losses = i > 0 ? Math.max(0, data[i - 1].close - currentPrice) : 0
    const avgGain = i === 0 ? gains : (data[i - 1].avgGain * 13 + gains) / 14
    const avgLoss = i === 0 ? losses : (data[i - 1].avgLoss * 13 + losses) / 14
    const rs = avgLoss === 0 ? 100 : avgGain / avgLoss
    const rsi = 100 - 100 / (1 + rs)

    const sma20ForBB = sma20
    const stdDev = Math.sqrt(data.slice(-20).reduce((sum, d) => sum + Math.pow(d.close - sma20ForBB, 2), 0) / 20) || 1
    const upperBB = sma20ForBB + stdDev * 2
    const lowerBB = sma20ForBB - stdDev * 2

    data.push({
      time: new Date(Date.now() - (100 - i) * 3600000).toISOString(),
      open: currentPrice - change / 2,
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
      lowerBB,
      avgGain,
      avgLoss,
    })
  }

  return data
}

const mockInvestments = {
  cefi: [
    { id: "1", name: "Apple Inc.", symbol: "AAPL", quantity: 50, currentValue: 18750, pnl: 1250, pnlPercent: 7.14, allocation: 15.2 },
    { id: "2", name: "Microsoft Corp.", symbol: "MSFT", quantity: 25, currentValue: 15625, pnl: -375, pnlPercent: -2.34, allocation: 12.7 },
    { id: "3", name: "Tesla Inc.", symbol: "TSLA", quantity: 30, currentValue: 11250, pnl: 2250, pnlPercent: 25, allocation: 9.1 },
    { id: "4", name: "Amazon.com Inc.", symbol: "AMZN", quantity: 15, currentValue: 9375, pnl: 1875, pnlPercent: 25, allocation: 7.6 },
  ],
  defi: [
    { id: "5", name: "Ethereum", symbol: "ETH", quantity: 2.5, currentValue: 6250, pnl: 1250, pnlPercent: 25, allocation: 5.1 },
    { id: "6", name: "Uniswap", symbol: "UNI", quantity: 500, currentValue: 2500, pnl: 500, pnlPercent: 25, allocation: 2 },
    { id: "7", name: "Chainlink", symbol: "LINK", quantity: 200, currentValue: 3000, pnl: 600, pnlPercent: 25, allocation: 2.4 },
    { id: "8", name: "Aave", symbol: "AAVE", quantity: 10, currentValue: 1250, pnl: 250, pnlPercent: 25, allocation: 1 },
  ],
}

export function InvestmentsAdvancedPage({ showLandingNav = false }: InvestmentsAdvancedPageProps) {
  const { theme } = useTheme()
  const [isPanelCollapsed, setIsPanelCollapsed] = useState(false)
  const [selectedTimeframe, setSelectedTimeframe] = useState("1D")
  const [selectedIndicators, setSelectedIndicators] = useState(["sma20", "sma50", "rsi", "macd"])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [chartData, setChartData] = useState<any[]>([])
  const [activeTab, setActiveTab] = useState("cefi")

  useEffect(() => {
    void loadChartData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTimeframe])

  const loadChartData = async () => {
    setIsLoading(true)
    setError(null)

    try {
      await new Promise((resolve) => setTimeout(resolve, 1000))
      const data = generateMockData()
      setChartData(data)
    } catch (err) {
      setError("Failed to load chart data")
    } finally {
      setIsLoading(false)
    }
  }

  const toggleIndicator = (indicator: string) => {
    setSelectedIndicators((prev) =>
      prev.includes(indicator) ? prev.filter((i) => i !== indicator) : [...prev, indicator],
    )
  }

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value)

  const formatPercent = (value: number) => `${value >= 0 ? "+" : ""}${value.toFixed(2)}%`

  const totalPortfolioValue = useMemo(
    () => [...mockInvestments.cefi, ...mockInvestments.defi].reduce((sum, inv) => sum + inv.currentValue, 0),
    [],
  )

  const totalPnL = useMemo(
    () => [...mockInvestments.cefi, ...mockInvestments.defi].reduce((sum, inv) => sum + inv.pnl, 0),
    [],
  )

  const totalPnLPercent = useMemo(() => {
    const totalCost = totalPortfolioValue - totalPnL
    return totalCost > 0 ? (totalPnL / totalCost) * 100 : 0
  }, [totalPortfolioValue, totalPnL])

  return (
    <div className={showLandingNav ? "min-h-screen bg-background" : "space-y-6"}>
      {showLandingNav && (
        <LandingNav className="sticky top-0 z-40 border-b border-white/10 bg-background/80 backdrop-blur-xl" />
      )}

      <div className={showLandingNav ? "container mx-auto px-4 py-6" : "px-1 sm:px-0"}>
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
                {(["1H", "4H", "1D", "1W", "1M"] as const).map((value) => (
                  <SelectItem key={value} value={value}>
                    {value}
                  </SelectItem>
                ))}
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
                      <CardDescription>Real-time price data with technical indicators</CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-green-600">
                        <div className="mr-2 h-2 w-2 animate-pulse rounded-full bg-green-600" />
                        Live
                      </Badge>
                      <Button variant="ghost" size="sm" onClick={loadChartData} disabled={isLoading}>
                        <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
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
                      <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                          <ComposedChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="time" tickFormatter={(value) => new Date(value).toLocaleTimeString()} />
                            <YAxis domain={["dataMin - 1000", "dataMax + 1000"]} />
                            <Tooltip
                              labelFormatter={(value) => new Date(value).toLocaleString()}
                              formatter={(value: any, name: string) => [
                                typeof value === "number" ? formatCurrency(value) : value,
                                name,
                              ]}
                            />
                            <Legend />
                            <Area type="monotone" dataKey="close" stroke="#8884d8" fill="url(#colorPrice)" name="Price" />
                            {selectedIndicators.includes("sma20") && (
                              <Line type="monotone" dataKey="sma20" stroke="#ff7300" strokeWidth={2} dot={false} name="SMA 20" />
                            )}
                            {selectedIndicators.includes("sma50") && (
                              <Line type="monotone" dataKey="sma50" stroke="#00ff00" strokeWidth={2} dot={false} name="SMA 50" />
                            )}
                            <defs>
                              <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#8884d8" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#8884d8" stopOpacity={0} />
                              </linearGradient>
                            </defs>
                          </ComposedChart>
                        </ResponsiveContainer>
                      </div>

                      <div className="grid gap-4 md:grid-cols-2">
                        {selectedIndicators.includes("rsi") && (
                          <Card>
                            <CardHeader className="pb-2">
                              <CardTitle className="text-sm">RSI (Relative Strength Index)</CardTitle>
                            </CardHeader>
                            <CardContent className="h-32">
                              <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={chartData}>
                                  <XAxis dataKey="time" hide />
                                  <YAxis domain={[0, 100]} />
                                  <Line type="monotone" dataKey="rsi" stroke="#ff4444" strokeWidth={1} dot={false} />
                                </LineChart>
                              </ResponsiveContainer>
                            </CardContent>
                          </Card>
                        )}

                        {selectedIndicators.includes("macd") && (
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
                                  <Line type="monotone" dataKey="signal" stroke="#ff7300" strokeWidth={1} dot={false} />
                                </ComposedChart>
                              </ResponsiveContainer>
                            </CardContent>
                          </Card>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {([
                          { key: "sma20", label: "SMA 20" },
                          { key: "sma50", label: "SMA 50" },
                          { key: "rsi", label: "RSI" },
                          { key: "macd", label: "MACD" },
                        ] as const).map(({ key, label }) => (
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

          <ResizablePanel defaultSize={25} minSize={20} collapsible collapsedSize={8}>
            <div className="flex h-full flex-col border-l bg-muted/30">
              <div className="flex items-center justify-between border-b px-4 py-3">
                <div>
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">Portfolio</p>
                  <p className="text-2xl font-bold">{formatCurrency(totalPortfolioValue)}</p>
                  <p className="text-sm text-green-600">
                    {formatCurrency(totalPnL)} ({totalPnLPercent.toFixed(2)}%)
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsPanelCollapsed((prev) => !prev)}
                  aria-label={isPanelCollapsed ? "Expand" : "Collapse"}
                >
                  {isPanelCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
                </Button>
              </div>

              {!isPanelCollapsed && (
                <div className="flex-1 overflow-hidden">
                  <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full">
                    <TabsList className="grid h-auto grid-cols-2 rounded-none bg-transparent">
                      <TabsTrigger value="cefi" className="rounded-none">
                        CeFi
                      </TabsTrigger>
                      <TabsTrigger value="defi" className="rounded-none">
                        DeFi
                      </TabsTrigger>
                    </TabsList>
                    <TabsContent value="cefi" className="h-full">
                      <ScrollArea className="h-[calc(100%-2rem)] px-4">
                        <div className="space-y-3 py-4">
                          {mockInvestments.cefi.map((investment) => (
                            <Card key={investment.id} className="border border-border/50 bg-background/70">
                              <CardContent className="space-y-2 p-4">
                                <div className="flex items-center justify-between">
                                  <div>
                                    <p className="text-sm font-semibold">{investment.name}</p>
                                    <p className="text-xs text-muted-foreground">
                                      {investment.symbol} • {investment.quantity} shares
                                    </p>
                                  </div>
                                  <Badge variant={investment.pnl >= 0 ? "default" : "destructive"}>
                                    {formatPercent(investment.pnlPercent)}
                                  </Badge>
                                </div>
                                <div className="flex items-center justify-between text-sm">
                                  <span>Value</span>
                                  <span className="font-semibold">{formatCurrency(investment.currentValue)}</span>
                                </div>
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      </ScrollArea>
                    </TabsContent>

                    <TabsContent value="defi" className="h-full">
                      <ScrollArea className="h-[calc(100%-2rem)] px-4">
                        <div className="space-y-3 py-4">
                          {mockInvestments.defi.map((investment) => (
                            <Card key={investment.id} className="border border-border/50 bg-background/70">
                              <CardContent className="space-y-2 p-4">
                                <div className="flex items-center justify-between">
                                  <div>
                                    <p className="text-sm font-semibold">{investment.name}</p>
                                    <p className="text-xs text-muted-foreground">
                                      {investment.symbol} • {investment.quantity} tokens
                                    </p>
                                  </div>
                                  <Badge variant={investment.pnl >= 0 ? "default" : "destructive"}>
                                    {formatPercent(investment.pnlPercent)}
                                  </Badge>
                                </div>
                                <div className="flex items-center justify-between text-sm">
                                  <span>Value</span>
                                  <span className="font-semibold">{formatCurrency(investment.currentValue)}</span>
                                </div>
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      </ScrollArea>
                    </TabsContent>
                  </Tabs>
                </div>
              )}
            </div>
          </ResizablePanel>
        </ResizablePanelGroup>

        <div className="mt-8 grid gap-6 lg:grid-cols-[2fr_1fr]">
          <Card>
            <CardHeader className="flex items-center justify-between">
              <div>
                <CardTitle>Strategy Scripts</CardTitle>
                <CardDescription>Manage live strategies and automation</CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Button size="sm" variant="outline">
                  <Play className="mr-2 h-4 w-4" />
                  Start All
                </Button>
                <Button size="sm" variant="ghost">
                  <Pause className="mr-2 h-4 w-4" />
                  Pause All
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-xl border border-border/50 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold">Momentum Pulse v4</p>
                    <p className="text-xs text-muted-foreground">CeFi • Live • Updated 2 mins ago</p>
                  </div>
                  <Badge variant="secondary" className="bg-emerald-600/15 text-emerald-500">
                    Running
                  </Badge>
                </div>
                <div className="mt-4 grid gap-4 sm:grid-cols-3">
                  <div>
                    <p className="text-xs text-muted-foreground">Capital Deployed</p>
                    <p className="text-base font-semibold">$120,000</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Annualized Return</p>
                    <p className="text-base font-semibold text-emerald-500">+18.5%</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Signals</p>
                    <p className="text-base font-semibold">6 Active</p>
                  </div>
                </div>
                <div className="mt-4 flex items-center gap-2">
                  <Button size="sm" variant="outline">
                    <Upload className="mr-2 h-4 w-4" />
                    Deploy Update
                  </Button>
                  <Button size="sm" variant="ghost">
                    <Settings className="mr-2 h-4 w-4" />
                    Configure
                  </Button>
                </div>
              </div>

              <div className="rounded-xl border border-border/50 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold">DeFi Yield Balancer</p>
                    <p className="text-xs text-muted-foreground">DeFi • Live • Updated 8 mins ago</p>
                  </div>
                  <Badge variant="secondary" className="bg-amber-500/15 text-amber-500">
                    Attention
                  </Badge>
                </div>
                <div className="mt-4 grid gap-4 sm:grid-cols-3">
                  <div>
                    <p className="text-xs text-muted-foreground">Capital Deployed</p>
                    <p className="text-base font-semibold">$48,000</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Annualized Return</p>
                    <p className="text-base font-semibold text-emerald-500">+9.4%</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Signals</p>
                    <p className="text-base font-semibold">4 Active</p>
                  </div>
                </div>
                <div className="mt-4 flex items-center gap-2">
                  <Button size="sm" variant="outline">
                    <Upload className="mr-2 h-4 w-4" />
                    Deploy Update
                  </Button>
                  <Button size="sm" variant="ghost">
                    <Settings className="mr-2 h-4 w-4" />
                    Configure
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Risk Center</CardTitle>
              <CardDescription>Monitor alerts and compliance checks</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-2xl border border-border/40 bg-background/70 p-4">
                <div className="flex items-center gap-3">
                  <AlertTriangle className="h-5 w-5 text-amber-500" />
                  <div>
                    <p className="text-sm font-semibold">Volatility Watch</p>
                    <p className="text-xs text-muted-foreground">
                      BTC/USD volatility exceeded 3σ over the last 4 hours
                    </p>
                  </div>
                </div>
                <div className="mt-3 flex gap-2">
                  <Button size="sm" variant="outline">
                    Adjust alerts
                  </Button>
                  <Button size="sm" variant="ghost">
                    Acknowledge
                  </Button>
                </div>
              </div>

              <div className="rounded-2xl border border-border/40 bg-background/70 p-4">
                <div className="flex items-center gap-3">
                  <CheckCircle className="h-5 w-5 text-emerald-500" />
                  <div>
                    <p className="text-sm font-semibold">Compliance Passed</p>
                    <p className="text-xs text-muted-foreground">
                      All connected exchanges passed KYC/AML checks today
                    </p>
                  </div>
                </div>
                <div className="mt-3 flex gap-2">
                  <Button size="sm" variant="outline">
                    Review policies
                  </Button>
                  <Button size="sm" variant="ghost">
                    Share summary
                  </Button>
                </div>
              </div>

              <div className="rounded-2xl border border-border/40 bg-background/70 p-4">
                <div className="flex items-center gap-3">
                  <XCircle className="h-5 w-5 text-destructive" />
                  <div>
                    <p className="text-sm font-semibold">Script failure</p>
                    <p className="text-xs text-muted-foreground">CeFi momentum bot paused after failed auth token refresh</p>
                  </div>
                </div>
                <div className="mt-3 flex gap-2">
                  <Button size="sm" variant="outline">
                    Restart script
                  </Button>
                  <Button size="sm" variant="ghost">
                    View logs
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Order Builder</CardTitle>
              <CardDescription>Stage multi-leg trades with risk controls</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="symbol">Symbol</Label>
                  <Input id="symbol" defaultValue="BTCUSD" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="order-type">Order type</Label>
                  <Select defaultValue="limit">
                    <SelectTrigger id="order-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="market">Market</SelectItem>
                      <SelectItem value="limit">Limit</SelectItem>
                      <SelectItem value="stop">Stop</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="quantity">Quantity</Label>
                  <Input id="quantity" type="number" defaultValue={1} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="price">Price</Label>
                  <Input id="price" type="number" defaultValue={47000} />
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Risk controls</Label>
                  <div className="space-y-2 rounded-xl border border-border/60 bg-background/70 p-4 text-sm">
                    <div className="flex items-center gap-2">
                      <Checkbox id="stop-loss" defaultChecked />
                      <Label htmlFor="stop-loss" className="text-sm">
                        Stop-loss at 8%
                      </Label>
                    </div>
                    <div className="flex items-center gap-2">
                      <Checkbox id="take-profit" defaultChecked />
                      <Label htmlFor="take-profit" className="text-sm">
                        Take-profit at 12%
                      </Label>
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Tags</Label>
                  <div className="flex flex-wrap gap-2">
                    {["Momentum", "BTC", "Automation"].map((tag) => (
                      <Badge key={tag} variant="outline">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button>
                  Submit order
                </Button>
                <Button variant="outline">
                  Simulate
                </Button>
                <Button variant="ghost">
                  Clear
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Workflow Automations</CardTitle>
              <CardDescription>Scripts with on/off ramps</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                {
                  title: "Weekly rebalance",
                  description: "Run every Friday 10am UTC",
                  status: "Active",
                  chains: "CeFi",
                },
                {
                  title: "Staking redistribution",
                  description: "Auto-compound ETH staking rewards",
                  status: "Paused",
                  chains: "DeFi",
                },
              ].map((automation) => (
                <div key={automation.title} className="rounded-2xl border border-border/50 bg-background/80 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold">{automation.title}</p>
                      <p className="text-xs text-muted-foreground">{automation.description}</p>
                      <p className="mt-2 text-xs text-muted-foreground">{automation.chains}</p>
                    </div>
                    <Badge variant={automation.status === "Active" ? "default" : "secondary"}>
                      {automation.status}
                    </Badge>
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    <Button size="sm" variant="outline">
                      <Edit className="mr-2 h-4 w-4" />
                      Edit
                    </Button>
                    <Button size="sm" variant="ghost">
                      <Copy className="mr-2 h-4 w-4" />
                      Duplicate
                    </Button>
                    <Button size="sm" variant="ghost" className="text-destructive">
                      <Trash2 className="mr-2 h-4 w-4" />
                      Remove
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
