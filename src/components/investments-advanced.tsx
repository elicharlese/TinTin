"use client"

import React, { useState, useEffect, useMemo } from "react"
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "@/components/ui/resizable"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"
import { Select as ThemeSelect, SelectContent as ThemeSelectContent, SelectItem as ThemeSelectItem, SelectTrigger as ThemeSelectTrigger, SelectValue as ThemeSelectValue } from "@/components/ui/select"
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
  PenTool,
  Eraser,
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

type StrategyStat = {
  label: string
  value: string
  accent?: string
}

type StrategyCard = {
  title: string
  meta: string
  badge: { label: string; className: string }
  stats: ReadonlyArray<StrategyStat>
}

type RiskAlert = {
  title: string
  description: string
  icon: React.ReactNode
  actions: ReadonlyArray<{ label: string; variant: "outline" | "ghost" }>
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
  const [selectedIndicators, setSelectedIndicators] = useState(["sma20", "sma50", "rsi", "macd", "bb", "vwap", "stoch"])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [chartData, setChartData] = useState<any[]>([])
  const [activeTab, setActiveTab] = useState("cefi")
  const [selectedAsset, setSelectedAsset] = useState<{ id: string; name: string; currentValue: number } | null>(null)
  const [assetsLoaded, setAssetsLoaded] = useState(false)
  const [assetsCollapsed, setAssetsCollapsed] = useState(false)
  const [themePreset, setThemePreset] = useState<"default" | "emerald" | "contrast">("default")
  const [drawingMode, setDrawingMode] = useState<"none" | "trend" | "fib">("none")
  const [newsItems, setNewsItems] = useState<ReadonlyArray<{ title: string; source: string; time: string }>>([])
  const [econEvents, setEconEvents] = useState<ReadonlyArray<{ title: string; time: string; impact: "low" | "med" | "high" }>>([])
  const [sentimentItems, setSentimentItems] = useState<ReadonlyArray<{ label: string; score: number }>>([])

  useEffect(() => {
    void loadChartData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTimeframe, selectedAsset])

  useEffect(() => {
    const loadAssets = () => setAssetsLoaded(true)
    if (typeof window !== "undefined") {
      if ("requestIdleCallback" in window) {
        ;(window as any).requestIdleCallback(loadAssets)
      } else {
        setTimeout(loadAssets, 150)
      }
    } else {
      loadAssets()
    }
  }, [])

  const loadChartData = async () => {
    setIsLoading(true)
    setError(null)

    try {
      await new Promise((resolve) => setTimeout(resolve, 1000))
      const data = generateMockData()
        .map((d) =>
          selectedAsset
            ? {
                ...d,
                close: d.close * (1 + (selectedAsset.currentValue % 10) / 200),
              }
            : d,
        )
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

  const chartPalette = useMemo(
    () => {
      switch (themePreset) {
        case "emerald":
          return {
            price: "#059669",
            areaFrom: "rgba(5,150,105,0.25)",
            areaTo: "rgba(5,150,105,0)",
            sma20: "#ea580c",
            sma50: "#10b981",
            bb: "#7c3aed",
            vwap: "#0ea5e9",
          }
        case "contrast":
          return {
            price: "#111827",
            areaFrom: "rgba(17,24,39,0.25)",
            areaTo: "rgba(17,24,39,0)",
            sma20: "#f59e0b",
            sma50: "#22c55e",
            bb: "#6366f1",
            vwap: "#14b8a6",
          }
        default:
          return {
            price: "#8884d8",
            areaFrom: "rgba(136,132,216,0.3)",
            areaTo: "rgba(136,132,216,0)",
            sma20: "#ff7300",
            sma50: "#00ff00",
            bb: "#7c3aed",
            vwap: "#0ea5e9",
          }
      }
    },
    [themePreset],
  )

  const enrichedChartData = useMemo(() => {
    if (!chartData.length) return []

    // Bollinger Bands (20), VWAP, Stochastic (14,3)
    const periodBB = 20
    const periodStoch = 14
    const smoothStoch = 3

    let cumulativePV = 0
    let cumulativeVolume = 0

    const closes: number[] = []

    return chartData.map((point, idx) => {
      const close = point.close as number
      const high = point.high as number
      const low = point.low as number
      const volume = point.volume as number
      const typicalPrice = (high + low + close) / 3
      cumulativePV += typicalPrice * volume
      cumulativeVolume += volume

      closes.push(close)
      const startIdx = Math.max(0, idx - periodBB + 1)
      const window = closes.slice(startIdx, idx + 1)
      const mean = window.reduce((s, v) => s + v, 0) / window.length
      const variance = window.reduce((s, v) => s + Math.pow(v - mean, 2), 0) / window.length
      const stdDev = Math.sqrt(variance)

      const bbUpper = mean + 2 * stdDev
      const bbLower = mean - 2 * stdDev

      const vwap = cumulativeVolume > 0 ? cumulativePV / cumulativeVolume : typicalPrice

      const stochStart = Math.max(0, idx - periodStoch + 1)
      const stochWindow = closes.slice(stochStart, idx + 1)
      const highestHigh = Math.max(...stochWindow)
      const lowestLow = Math.min(...stochWindow)
      const percentK = highestHigh !== lowestLow ? ((close - lowestLow) / (highestHigh - lowestLow)) * 100 : 0

      // %D smoothing
      const recentK = chartData.slice(Math.max(0, idx - smoothStoch + 1), idx + 1).map((p, i, arr) => {
        const j = idx - (arr.length - 1 - i)
        const closeJ = closes[j]
        const stochStartJ = Math.max(0, j - periodStoch + 1)
        const stochWindowJ = closes.slice(stochStartJ, j + 1)
        const hhJ = Math.max(...stochWindowJ)
        const llJ = Math.min(...stochWindowJ)
        return hhJ !== llJ ? ((closeJ - llJ) / (hhJ - llJ)) * 100 : 0
      })
      const percentD = recentK.reduce((s, v) => s + v, 0) / recentK.length

      return {
        ...point,
        bbUpper,
        bbLower,
        vwap,
        stochK: percentK,
        stochD: percentD,
      }
    })
  }, [chartData])

  const combinedAssets = useMemo(
    () =>
      [...mockInvestments.cefi, ...mockInvestments.defi].map((inv) => ({
        id: inv.id,
        name: inv.name,
        currentValue: inv.currentValue,
        symbol: inv.symbol,
        allocation: inv.allocation ?? 0,
        pnlPercent: inv.pnlPercent ?? 0,
        chain: mockInvestments.cefi.includes(inv as any) ? "cefi" : "defi",
      })),
    [],
  )

  const handleAssetSelect = (assetId: string) => {
    const asset = combinedAssets.find((a) => a.id === assetId)
    if (!asset) return
    setSelectedAsset({ id: asset.id, name: asset.name, currentValue: asset.currentValue })
  }

  const handleAssetDrop: React.DragEventHandler<HTMLDivElement> = (event) => {
    event.preventDefault()
    const assetId = event.dataTransfer.getData("text/asset-id")
    if (assetId) handleAssetSelect(assetId)
  }

  const shellClassName = showLandingNav ? "min-h-screen bg-background" : "min-h-full bg-transparent"
  const contentClassName = showLandingNav
    ? "container mx-auto w-full max-w-[1500px] px-4 py-6 space-y-8"
    : "mx-auto flex w-full max-w-[1700px] flex-col gap-10 px-4 pb-16 pt-6 sm:px-6 xl:px-10 2xl:px-14"

  const strategyCards: ReadonlyArray<StrategyCard> = []

  const riskAlerts: ReadonlyArray<RiskAlert> = []
  const workflowAutomations: ReadonlyArray<{ title: string; description: string; status: string; chains: string }> = []
  const hasOrderTemplate = false

  return (
    <div className={shellClassName}>
      {showLandingNav && (
        <LandingNav className="sticky top-0 z-40 border-b border-white/10 bg-background/80 backdrop-blur-xl" />
      )}

      <div className={contentClassName}>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold leading-tight lg:text-4xl">Investments</h1>
          </div>
          <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-border/40 bg-card/40 p-3 backdrop-blur">
            <Select value={selectedTimeframe} onValueChange={setSelectedTimeframe}>
              <SelectTrigger className="w-28">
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
            <Button variant="outline" size="sm" className="min-w-[140px]">
              <Upload className="mr-2 h-4 w-4" />
              Upload Script
            </Button>
            <Button variant="outline" size="sm" className="min-w-[140px]">
              <Settings className="mr-2 h-4 w-4" />
              Indicators
            </Button>
            <ThemeSelect value={themePreset} onValueChange={(v) => setThemePreset(v as typeof themePreset)}>
              <ThemeSelectTrigger className="w-32">
                <ThemeSelectValue placeholder="Theme" />
              </ThemeSelectTrigger>
              <ThemeSelectContent>
                <ThemeSelectItem value="default">Default</ThemeSelectItem>
                <ThemeSelectItem value="emerald">Emerald</ThemeSelectItem>
                <ThemeSelectItem value="contrast">Contrast</ThemeSelectItem>
              </ThemeSelectContent>
            </ThemeSelect>
          </div>
        </div>

        <ResizablePanelGroup
          direction="horizontal"
          className="min-h-[640px] w-full overflow-hidden rounded-3xl border border-border/50 bg-card/30 shadow-none"
        >
          <ResizablePanel defaultSize={75} minSize={50}>
            <div className="h-full p-4 sm:p-6 lg:p-8">
              <Card className="h-full border-none bg-background/70 shadow-none">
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
                <CardContent
                  className="h-[calc(100%-80px)]"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleAssetDrop}
                >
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
                      {selectedAsset && (
                        <div className="flex items-center justify-between rounded-lg border border-border/50 bg-background/70 px-3 py-2 text-sm">
                          <span className="font-medium">{selectedAsset.name}</span>
                          <span className="text-muted-foreground">Linked to chart</span>
                        </div>
                      )}
                      <div className="flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          variant={drawingMode === "trend" ? "default" : "outline"}
                          onClick={() => setDrawingMode((m) => (m === "trend" ? "none" : "trend"))}
                        >
                          <PenTool className="mr-2 h-4 w-4" />
                          Trend line
                        </Button>
                        <Button
                          size="sm"
                          variant={drawingMode === "fib" ? "default" : "outline"}
                          onClick={() => setDrawingMode((m) => (m === "fib" ? "none" : "fib"))}
                        >
                          <TrendingUp className="mr-2 h-4 w-4" />
                          Fibonacci
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => setDrawingMode("none")}>Clear overlays</Button>
                      </div>
                      <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                          <ComposedChart data={enrichedChartData}>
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
                            <Area
                              type="monotone"
                              dataKey="close"
                              stroke={chartPalette.price}
                              fill={`url(#colorPrice-${themePreset})`}
                              name="Price"
                            />
                            {selectedIndicators.includes("bb") && (
                              <>
                                <Line type="monotone" dataKey="bbUpper" stroke={chartPalette.bb} strokeDasharray="4 4" dot={false} name="BB Upper" />
                                <Line type="monotone" dataKey="bbLower" stroke={chartPalette.bb} strokeDasharray="4 4" dot={false} name="BB Lower" />
                              </>
                            )}
                            {selectedIndicators.includes("sma20") && (
                              <Line type="monotone" dataKey="sma20" stroke={chartPalette.sma20} strokeWidth={2} dot={false} name="SMA 20" />
                            )}
                            {selectedIndicators.includes("sma50") && (
                              <Line type="monotone" dataKey="sma50" stroke={chartPalette.sma50} strokeWidth={2} dot={false} name="SMA 50" />
                            )}
                            {selectedIndicators.includes("vwap") && (
                              <Line type="monotone" dataKey="vwap" stroke={chartPalette.vwap} strokeWidth={2} dot={false} name="VWAP" />
                            )}
                            <defs>
                              <linearGradient id={`colorPrice-${themePreset}`} x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor={chartPalette.areaFrom} stopOpacity={1} />
                                <stop offset="95%" stopColor={chartPalette.areaTo} stopOpacity={1} />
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
                          { key: "bb", label: "Bollinger" },
                          { key: "vwap", label: "VWAP" },
                          { key: "stoch", label: "Stochastic" },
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
            <div className="flex h-full flex-col border-l border-border/60 bg-background/60">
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
                    <div className="flex items-center justify-between gap-2 pb-2">
                      <TabsList className="grid h-auto grid-cols-2 rounded-xl border border-border/50 bg-background/70 px-1 py-1">
                        <TabsTrigger
                          value="cefi"
                          className="rounded-lg text-sm font-medium data-[state=active]:bg-card data-[state=active]:shadow-sm data-[state=active]:text-primary"
                        >
                          CeFi
                        </TabsTrigger>
                        <TabsTrigger
                          value="defi"
                          className="rounded-lg text-sm font-medium data-[state=active]:bg-card data-[state=active]:shadow-sm data-[state=active]:text-primary"
                        >
                          DeFi
                        </TabsTrigger>
                      </TabsList>
                      <Button variant="ghost" size="icon" onClick={() => setAssetsCollapsed((prev) => !prev)} aria-label="Toggle assets list">
                        {assetsCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
                      </Button>
                    </div>
                    <TabsContent value="cefi" className="h-full">
                      {assetsLoaded ? (
                        <ScrollArea className={`px-4 transition-[max-height] duration-200 ${assetsCollapsed ? "max-h-20" : "h-[calc(100%-2rem)]"}`}>
                          <div className="space-y-3 py-4">
                            {mockInvestments.cefi.map((investment) => (
                              <Card
                                key={investment.id}
                                className="border border-border/50 bg-background/70 cursor-pointer"
                                draggable
                                onDragStart={(event) => event.dataTransfer.setData("text/asset-id", investment.id)}
                                onClick={() => handleAssetSelect(investment.id)}
                              >
                                <CardContent className="space-y-2 p-4">
                                  <div className="flex items-center justify-between">
                                    <div>
                                      <p className="text-sm font-semibold">{investment.name}</p>
                                      <p className="text-xs text-muted-foreground">{investment.symbol} • {investment.quantity} tokens</p>
                                    </div>
                                    <Badge variant="secondary">{investment.pnlPercent > 0 ? "+" : ""}{investment.pnlPercent}%</Badge>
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
                      ) : (
                        <div className="px-4 py-6 text-sm text-muted-foreground">Loading assets…</div>
                      )}
                    </TabsContent>
                    <TabsContent value="defi" className="h-full">
                      {assetsLoaded ? (
                        <ScrollArea className={`px-4 transition-[max-height] duration-200 ${assetsCollapsed ? "max-h-20" : "h-[calc(100%-2rem)]"}`}>
                          <div className="space-y-3 py-4">
                            {mockInvestments.defi.map((investment) => (
                              <Card
                                key={investment.id}
                                className="border border-border/50 bg-background/70 cursor-pointer"
                                draggable
                                onDragStart={(event) => event.dataTransfer.setData("text/asset-id", investment.id)}
                                onClick={() => handleAssetSelect(investment.id)}
                              >
                                <CardContent className="space-y-2 p-4">
                                  <div className="flex items-center justify-between">
                                    <div>
                                      <p className="text-sm font-semibold">{investment.name}</p>
                                      <p className="text-xs text-muted-foreground">{investment.symbol} • {investment.quantity} tokens</p>
                                    </div>
                                    <Badge variant="secondary">{investment.pnlPercent > 0 ? "+" : ""}{investment.pnlPercent}%</Badge>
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
                      ) : (
                        <div className="px-4 py-6 text-sm text-muted-foreground">Loading assets…</div>
                      )}
                    </TabsContent>
                  </Tabs>
                </div>
              )}
            </div>
          </ResizablePanel>
        </ResizablePanelGroup>

        <div className="grid gap-6 xl:grid-cols-12">
          <div className="xl:col-span-8">
            <Card className="h-full">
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
              <CardContent className="grid gap-4 md:grid-cols-2">
                {strategyCards.length === 0 ? (
                  <div className="col-span-full rounded-2xl border border-dashed border-border/50 bg-background/60 p-6 text-sm text-muted-foreground">
                    No strategy scripts yet. Connect a strategy or upload one to get started.
                  </div>
                ) : (
                  strategyCards.map((strategy) => (
                    <div key={strategy.title} className="rounded-2xl border border-border/40 bg-background/70 p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-semibold">{strategy.title}</p>
                          <p className="text-xs text-muted-foreground">{strategy.meta}</p>
                        </div>
                        <Badge variant="secondary" className={strategy.badge.className}>
                          {strategy.badge.label}
                        </Badge>
                      </div>
                      <div className="mt-4 grid gap-4 sm:grid-cols-3">
                        {strategy.stats.map((stat) => (
                          <div key={stat.label}>
                            <p className="text-xs text-muted-foreground">{stat.label}</p>
                            <p className={`text-base font-semibold ${stat.accent ?? ""}`}>{stat.value}</p>
                          </div>
                        ))}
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
                  ))
                )}
              </CardContent>
            </Card>
          </div>

          <div className="xl:col-span-4">
            <Card className="h-full">
              <CardHeader>
                <CardTitle>Risk Center</CardTitle>
                <CardDescription>Monitor alerts and compliance checks</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {riskAlerts.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-border/50 bg-background/60 p-6 text-sm text-muted-foreground">
                    No risk alerts yet. Connect data sources to surface compliance or volatility signals.
                  </div>
                ) : (
                  riskAlerts.map((alert) => (
                    <div key={alert.title} className="rounded-2xl border border-border/40 bg-background/70 p-4">
                      <div className="flex items-center gap-3">
                        {alert.icon}
                        <div>
                          <p className="text-sm font-semibold">{alert.title}</p>
                          <p className="text-xs text-muted-foreground">{alert.description}</p>
                        </div>
                      </div>
                      <div className="mt-3 flex gap-2">
                        {alert.actions.map((action) => (
                          <Button key={action.label} size="sm" variant={action.variant}>
                            {action.label}
                          </Button>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="grid gap-6 xl:grid-cols-12">
          <div className="xl:col-span-6">
            <Card className="h-full">
              <CardHeader>
                <CardTitle>Order Builder</CardTitle>
                <CardDescription>Stage multi-leg trades with risk controls</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {hasOrderTemplate ? (
                  <div className="text-sm text-muted-foreground">Order builder loaded.</div>
                ) : (
                  <div className="rounded-2xl border border-dashed border-border/50 bg-background/60 p-6 text-sm text-muted-foreground">
                    No saved order templates yet. Create or import an order to get started.
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="xl:col-span-6">
            <Card className="h-full">
              <CardHeader>
                <CardTitle>Workflow Automations</CardTitle>
                <CardDescription>Scripts with on/off ramps</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {workflowAutomations.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-border/50 bg-background/60 p-6 text-sm text-muted-foreground">
                    No workflow automations yet. Connect or create automations to see them here.
                  </div>
                ) : (
                  workflowAutomations.map((automation) => (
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
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        <Card className="border-border/40 bg-background/70">
          <CardHeader className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Market Intel</CardTitle>
              <CardDescription>Placeholders for live news, economic calendar, and sentiment feeds.</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-3">
                <p className="text-sm font-semibold">News</p>
                {newsItems.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-border/50 bg-background/60 p-4 text-sm text-muted-foreground">
                    Connect a news feed to see live headlines here.
                  </div>
                ) : (
                  newsItems.map((item) => (
                    <div key={item.title} className="rounded-lg border border-border/40 bg-background/80 p-3">
                      <p className="text-sm font-medium">{item.title}</p>
                      <p className="text-xs text-muted-foreground">{item.source} • {item.time}</p>
                    </div>
                  ))
                )}
              </div>

              <div className="space-y-3">
                <p className="text-sm font-semibold">Economic calendar</p>
                {econEvents.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-border/50 bg-background/60 p-4 text-sm text-muted-foreground">
                    Connect an economic calendar feed to see events.
                  </div>
                ) : (
                  econEvents.map((event) => (
                    <div key={event.title} className="rounded-lg border border-border/40 bg-background/80 p-3">
                      <p className="text-sm font-medium">{event.title}</p>
                      <p className="text-xs text-muted-foreground">{event.time}</p>
                      <span
                        className={cn(
                          "mt-1 inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium",
                          event.impact === "high" && "bg-destructive/10 text-destructive",
                          event.impact === "med" && "bg-amber-500/10 text-amber-600",
                          event.impact === "low" && "bg-emerald-500/10 text-emerald-600",
                        )}
                      >
                        {event.impact.toUpperCase()} impact
                      </span>
                    </div>
                  ))
                )}
              </div>

              <div className="space-y-3">
                <p className="text-sm font-semibold">Sentiment</p>
                {sentimentItems.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-border/50 bg-background/60 p-4 text-sm text-muted-foreground">
                    Connect a sentiment feed to see scores.
                  </div>
                ) : (
                  sentimentItems.map((item) => (
                    <div key={item.label} className="rounded-lg border border-border/40 bg-background/80 p-3">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium">{item.label}</p>
                        <span className="text-sm font-semibold">{item.score}</span>
                      </div>
                      <div className="mt-2 h-2 rounded-full bg-muted">
                        <div
                          className="h-2 rounded-full bg-emerald-500"
                          style={{ width: `${Math.min(100, Math.max(0, item.score))}%` }}
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
