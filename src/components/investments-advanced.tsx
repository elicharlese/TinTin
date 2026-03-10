"use client"

import React, { useEffect, useMemo, useState } from "react"
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "@/components/ui/resizable"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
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
  Minus,
  Square,
  Crosshair,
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

type Investment = {
  id: string
  name: string
  symbol: string
  quantity: number
  currentValue: number
  pnl: number
  pnlPercent: number
  allocation: number
}

type RiskAlert = {
  title: string
  description: string
  icon: React.ReactNode
  actions: ReadonlyArray<{ label: string; variant: "outline" | "ghost" }>
}

const generateMockData = () => {
  const points: any[] = []
  const start = Date.now() - 12 * 3600000 // 12 hours of flat data
  for (let i = 0; i < 24; i++) {
    const time = new Date(start + i * 30 * 60 * 1000).toISOString()
    const close = 0
    points.push({
      time,
      open: close,
      high: close,
      low: close,
      close,
      volume: 0,
      sma20: close,
      sma50: close,
      ema12: close,
      ema26: close,
      macd: 0,
      signal: 0,
      rsi: 50,
      upperBB: close,
      lowerBB: close,
      vwap: close,
      stochK: 0,
      stochD: 0,
    })
  }
  return points
}

const coingeckoMap: Record<string, string> = {
  BTC: "bitcoin",
  ETH: "ethereum",
  SOL: "solana",
  USDC: "usd-coin",
  STETH: "staked-ether",
}

type MarketDataResponse = {
  success: boolean
  data?: {
    symbol: string
    price: number
    change: number
    changePercent: number
    volume?: number
    lastUpdated?: string
  }
  error?: string
  message?: string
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
  const [selectedAsset, setSelectedAsset] = useState<Investment | null>(null)
  const [assetsLoaded, setAssetsLoaded] = useState(false)
  const [assetsCollapsed, setAssetsCollapsed] = useState(false)
  const [themePreset, setThemePreset] = useState<"default" | "emerald" | "contrast">("default")
  const [drawingMode, setDrawingMode] = useState<"none" | "trend" | "fib" | "horizontal" | "rectangle">("none")
  const [liveInvestments, setLiveInvestments] = useState<{ cefi: Investment[]; defi: Investment[] } | null>(null)
  const [newsItems, setNewsItems] = useState<ReadonlyArray<{ title: string; source: string; time: string }>>([])
  const [econEvents, setEconEvents] = useState<ReadonlyArray<{ title: string; time: string; impact: "low" | "med" | "high" }>>([])
  const [sentimentItems, setSentimentItems] = useState<ReadonlyArray<{ label: string; score: number }>>([])

  useEffect(() => {
    void loadChartData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTimeframe, selectedAsset])

  useEffect(() => {
    if (selectedAsset || !liveInvestments) return
    const first = liveInvestments.cefi[0] ?? liveInvestments.defi[0] ?? null
    if (first) {
      setSelectedAsset(first)
    }
  }, [liveInvestments, selectedAsset])

  useEffect(() => {
    const fetchFromCoingecko = async (symbol: string) => {
      const assetId = coingeckoMap[symbol]
      if (!assetId) return null
      try {
        const res = await fetch(
          `https://api.coingecko.com/api/v3/simple/price?ids=${assetId}&vs_currencies=usd&include_24hr_change=true`,
        )
        if (!res.ok) throw new Error("coingecko fetch failed")
        const data = (await res.json()) as Record<string, { usd: number; usd_24h_change?: number }>
        const entry = data[assetId]
        if (!entry || typeof entry.usd !== "number") return null
        return {
          symbol,
          price: entry.usd,
          change: entry.usd * ((entry.usd_24h_change ?? 0) / 100),
          changePercent: entry.usd_24h_change ?? 0,
        }
      } catch (err) {
        return null
      }
    }

    const fetchMarket = async (symbol: string) => {
      return fetchFromCoingecko(symbol)
    }

    const loadAssets = async () => {
      const all: Investment[] = []
      const marketMap = new Map<string, Awaited<ReturnType<typeof fetchMarket>>>()

      const compute = (list: Investment[]) =>
        list.map((inv) => {
          const market = marketMap.get(inv.symbol)
          const derivedPrice = inv.quantity > 0 ? inv.currentValue / inv.quantity : null
          const price = market?.price ?? derivedPrice ?? 100
          const currentValue = price * inv.quantity
          const pnlPercent = market?.changePercent ?? inv.pnlPercent
          const pnl = currentValue * (pnlPercent / 100)
          return { ...inv, currentValue, pnl, pnlPercent }
        })

      try {
        await Promise.all(
          Array.from(new Set(all.map((inv) => inv.symbol))).map(async (symbol) => {
            marketMap.set(symbol, await fetchMarket(symbol))
          }),
        )

        setLiveInvestments({
          cefi: compute([]),
          defi: compute([]),
        })
      } catch (err) {
        setError("Showing cached portfolio while market data is offline")
        setLiveInvestments({
          cefi: compute([]),
          defi: compute([]),
        })
      } finally {
        setAssetsLoaded(true)
      }
    }

    void loadAssets()
  }, [])

  const loadChartData = async () => {
    setIsLoading(true)
    setError(null)

    const fallbackPrice = selectedAsset?.quantity && selectedAsset.currentValue
      ? selectedAsset.currentValue / selectedAsset.quantity
      : 100

    const buildFlatChart = (price: number) => {
      const now = Date.now()
      return Array.from({ length: 24 }).map((_, idx) => {
        const time = new Date(now - (23 - idx) * 30 * 60 * 1000).toISOString()
        return {
          time,
          open: price,
          high: price,
          low: price,
          close: price,
          volume: 0,
          sma20: price,
          sma50: price,
          ema12: price,
          ema26: price,
          macd: 0,
          signal: 0,
          rsi: 50,
          upperBB: price,
          lowerBB: price,
          vwap: price,
          stochK: 0,
          stochD: 0,
        }
      })
    }

    const safeFetch = async (url: string, timeoutMs = 12000) => {
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), timeoutMs)
      try {
        return await fetch(url, { signal: controller.signal })
      } finally {
        clearTimeout(timer)
      }
    }

    try {
      const symbol = selectedAsset?.symbol ?? "BTC"
      const assetId = coingeckoMap[symbol] ?? "bitcoin"
      const res = await safeFetch(
        `https://api.coingecko.com/api/v3/coins/${assetId}/market_chart?vs_currency=usd&days=1&interval=hourly`,
      )

      if (res.ok) {
        const data = (await res.json()) as { prices?: [number, number][]; total_volumes?: [number, number][] }
        if (data.prices?.length) {
          const chart = data.prices.map(([timestamp, price], idx) => {
            const volume = data.total_volumes?.[idx]?.[1] ?? 0
            return {
              time: new Date(timestamp).toISOString(),
              open: price,
              high: price,
              low: price,
              close: price,
              volume,
              sma20: price,
              sma50: price,
              ema12: price,
              ema26: price,
              macd: 0,
              signal: 0,
              rsi: 50,
              upperBB: price,
              lowerBB: price,
              vwap: price,
              stochK: 0,
              stochD: 0,
            }
          })
          setChartData(chart)
          return
        }
      } else {
        setError(`Market feed unavailable (status ${res.status} ${res.statusText || ""}). Showing fallback data.`)
      }

      // fallback: simple price fetch then flat chart
      const simpleRes = await safeFetch(
        `https://api.coingecko.com/api/v3/simple/price?ids=${assetId}&vs_currencies=usd&include_24hr_change=true`,
      )
      if (simpleRes.ok) {
        const simple = (await simpleRes.json()) as Record<string, { usd: number }>
        const price = simple[assetId]?.usd
        if (typeof price === "number") {
          setChartData(buildFlatChart(price))
          return
        }
      } else {
        setError(`Market feed unavailable (status ${simpleRes.status} ${simpleRes.statusText || ""}). Showing fallback data.`)
      }

      setError("Failed to load market data; showing fallback")
      setChartData(buildFlatChart(fallbackPrice))
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        setError("Market feed request timed out. Showing cached data.")
      } else {
        setError(err instanceof Error ? err.message : "Failed to load market data; showing fallback")
      }
      setChartData(buildFlatChart(fallbackPrice))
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

  const formatCurrencyCompact = (value: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(value)

  const formatPercent = (value: number) => `${value >= 0 ? "+" : ""}${value.toFixed(2)}%`

  const totalPortfolioValue = useMemo(() => {
    if (!liveInvestments) return 0
    return [...liveInvestments.cefi, ...liveInvestments.defi].reduce((sum, inv) => sum + inv.currentValue, 0)
  }, [liveInvestments])

  const totalPnL = useMemo(() => {
    if (!liveInvestments) return 0
    return [...liveInvestments.cefi, ...liveInvestments.defi].reduce((sum, inv) => sum + inv.pnl, 0)
  }, [liveInvestments])

  const totalPnLPercent = useMemo(() => {
    if (totalPortfolioValue === 0) return 0
    return (totalPnL / totalPortfolioValue) * 100
  }, [totalPnL, totalPortfolioValue])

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

  const hasChart = enrichedChartData.length > 0 || chartData.length > 0

  const displayedAssets = useMemo(() => liveInvestments ?? { cefi: [], defi: [] }, [liveInvestments])

  const combinedAssets: Investment[] = useMemo(() => {
    return [...displayedAssets.cefi, ...displayedAssets.defi]
  }, [displayedAssets])

  const handleAssetSelect = (assetId: string) => {
    const asset = combinedAssets.find((a) => a.id === assetId)
    if (!asset) return
    setSelectedAsset(asset)
    // refresh chart for newly selected asset
    void loadChartData()
  }

  const handleAssetDrop: React.DragEventHandler<HTMLDivElement> = (event) => {
    event.preventDefault()
    const assetId = event.dataTransfer.getData("text/asset-id")
    if (assetId) handleAssetSelect(assetId)
  }

  const shellClassName = showLandingNav ? "min-h-screen bg-background" : "min-h-full bg-transparent"
  const contentClassName = showLandingNav
    ? "container mx-auto w-full max-w-[1500px] px-4 py-6 space-y-8"
    : "mx-auto flex w-full max-w-[1700px] flex-col gap-10 px-4 pb-16 pt-6 sm:px-6 lg:px-8 xl:px-10 2xl:px-14"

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
        <div className="flex flex-col gap-4 sm:gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-bold leading-tight lg:text-4xl">Investments</h1>
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 rounded-2xl border border-border/40 bg-card/40 p-2 sm:p-3 backdrop-blur">
            <Select value={selectedTimeframe} onValueChange={setSelectedTimeframe}>
              <SelectTrigger className="w-24 sm:w-28 text-xs sm:text-sm">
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
            <Button variant="outline" size="sm" className="min-w-[100px] sm:min-w-[140px] text-xs sm:text-sm">
              <Upload className="mr-1 sm:mr-2 h-3 w-3 sm:h-4 sm:w-4" />
              <span className="hidden xs:inline">Upload</span>
              <span className="xs:hidden">Up</span>
            </Button>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" size="sm" className="min-w-[100px] sm:min-w-[140px] text-xs sm:text-sm">
                  <Settings className="mr-1 sm:mr-2 h-3 w-3 sm:h-4 sm:w-4" />
                  <span className="hidden xs:inline">Indicators</span>
                  <span className="xs:hidden">Ind</span>
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-72 space-y-3">
                <p className="text-sm font-semibold text-muted-foreground">Overlay & indicator toggles</p>
                <div className="grid grid-cols-2 gap-2">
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
              </PopoverContent>
            </Popover>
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
          className="min-h-[400px] sm:min-h-[640px] w-full overflow-hidden rounded-3xl border border-border/50 bg-card/30 shadow-none"
        >
          <ResizablePanel defaultSize={75} minSize={50}>
            <div className="h-full p-3 sm:p-4 lg:p-6 lg:p-8">
              <Card className="h-full border-none bg-background/70 shadow-none">
                <CardHeader className="pb-2 sm:pb-3">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div>
                      <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                        <BarChart3 className="h-4 w-4 sm:h-5 sm:w-5" />
                        {(selectedAsset?.name || "BTC/USD") + " Advanced Chart"}
                      </CardTitle>
                      <CardDescription className="text-xs sm:text-sm">Real-time price data with technical indicators</CardDescription>
                    </div>
                    <div className="flex items-center gap-1 sm:gap-2">
                      <Badge variant="outline" className="text-green-600 text-xs">
                        <div className="mr-1 sm:mr-2 h-2 w-2 animate-pulse rounded-full bg-green-600" />
                        <span className="hidden sm:inline">Live</span>
                        <span className="sm:hidden">●</span>
                      </Badge>
                      <Button variant="ghost" size="sm" onClick={loadChartData} disabled={isLoading} className="h-8 w-8 sm:h-auto sm:w-auto">
                        <RefreshCw className={`h-3 w-3 sm:h-4 sm:w-4 ${isLoading ? "animate-spin" : ""}`} />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent
                  className="h-[calc(100%-80px)]"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleAssetDrop}
                >
                  {!hasChart && error ? (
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
                      {error && (
                        <div className="flex items-center gap-2 rounded-md border border-border/50 bg-muted/40 px-3 py-2 text-sm text-muted-foreground">
                          <AlertTriangle className="h-4 w-4" />
                          Showing cached data while market feed is offline.
                        </div>
                      )}
                      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-border/40 bg-background/60 p-3">
                        <Button
                          size="icon"
                          variant={drawingMode === "trend" ? "default" : "outline"}
                          onClick={() => setDrawingMode((m) => (m === "trend" ? "none" : "trend"))}
                          aria-label="Trend line"
                        >
                          <PenTool className="h-4 w-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant={drawingMode === "fib" ? "default" : "outline"}
                          onClick={() => setDrawingMode((m) => (m === "fib" ? "none" : "fib"))}
                          aria-label="Fibonacci"
                        >
                          <TrendingUp className="h-4 w-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant={drawingMode === "horizontal" ? "default" : "outline"}
                          onClick={() => setDrawingMode((m) => (m === "horizontal" ? "none" : "horizontal"))}
                          aria-label="Horizontal line"
                        >
                          <Minus className="h-4 w-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant={drawingMode === "rectangle" ? "default" : "outline"}
                          onClick={() => setDrawingMode((m) => (m === "rectangle" ? "none" : "rectangle"))}
                          aria-label="Rectangle"
                        >
                          <Square className="h-4 w-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="outline"
                          onClick={() => setDrawingMode("none")}
                          aria-label="Reset overlays"
                        >
                          <Eraser className="h-4 w-4" />
                        </Button>
                        <div className="h-4 w-px bg-border/50" aria-hidden />
                        <Button
                          size="icon"
                          variant="outline"
                          aria-label="Crosshair"
                          onClick={() => setDrawingMode((m) => (m === "none" ? "none" : m))}
                        >
                          <Crosshair className="h-4 w-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          aria-label="Clear overlays"
                          onClick={() => setDrawingMode("none")}
                        >
                          <RefreshCw className="h-4 w-4" />
                        </Button>
                      </div>

                      <div className="relative rounded-2xl border border-border/40 bg-background/60 p-4">
                        <div className="h-80">
                          <ResponsiveContainer width="100%" height="100%">
                            <ComposedChart data={enrichedChartData}>
                              <CartesianGrid strokeDasharray="3 3" />
                              <XAxis dataKey="time" tickFormatter={(value) => new Date(value).toLocaleTimeString()} />
                              <YAxis domain={["dataMin - 1000", "dataMax + 1000"]} tickFormatter={formatCurrencyCompact} />
                              <Tooltip
                                labelFormatter={(value) => new Date(value).toLocaleString()}
                                formatter={((value: any, name?: string) => [
                                  typeof value === "number" ? formatCurrency(value) : value,
                                  name ?? "",
                                ]) as any}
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

                        {/* Indicator toggle buttons removed from chart area */}
                      </div>

                      <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2">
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
                    {formatCurrency(totalPnL)}
                  </p>
                </div>
                {/* Expand/Collapse controls removed */}
              </div>

              {!isPanelCollapsed && (
                <div className="flex-1 overflow-hidden">
                  <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full">
                    <div className="flex items-center justify-center gap-2 pb-2 mt-[10px]">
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
                      {/* Assets collapse toggle removed */}
                    </div>
                    <TabsContent value="cefi" className="h-full">
                      {assetsLoaded ? (
                        <ScrollArea className={`px-4 transition-[max-height] duration-200 ${assetsCollapsed ? "max-h-20" : "h-[calc(100%-2rem)]"}`}>
                          <div className="space-y-3 pt-3 pb-4">
                            {displayedAssets.cefi.map((investment) => (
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
                          <div className="space-y-3 pt-3 pb-4">
                            {displayedAssets.defi.map((investment) => (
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

        <div className="grid gap-4 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <Card className="h-full">
              <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                  <CardTitle className="text-lg sm:text-xl">Strategy Scripts</CardTitle>
                  <CardDescription className="text-sm">Manage live strategies and automation</CardDescription>
                </div>
                <div className="flex items-center gap-1 sm:gap-2">
                  <Button size="sm" variant="outline" className="text-xs sm:text-sm">
                    <Play className="mr-1 sm:mr-2 h-3 w-3 sm:h-4 sm:w-4" />
                    <span className="hidden sm:inline">Start All</span>
                    <span className="sm:hidden">▶</span>
                  </Button>
                  <Button size="sm" variant="ghost" className="text-xs sm:text-sm">
                    <Pause className="mr-1 sm:mr-2 h-3 w-3 sm:h-4 sm:w-4" />
                    <span className="hidden sm:inline">Pause All</span>
                    <span className="sm:hidden">⏸</span>
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2">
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
                      <div className="mt-3 sm:mt-4 grid gap-2 sm:gap-4 grid-cols-3">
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

          <div className="lg:col-span-4">
            <Card className="h-full">
              <CardHeader>
                <CardTitle className="text-lg sm:text-xl">Risk Center</CardTitle>
                <CardDescription className="text-sm">Monitor alerts and compliance checks</CardDescription>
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

          <div className="lg:col-span-6">
            <Card className="h-full">
              <CardHeader>
                <CardTitle className="text-lg sm:text-xl">Workflow Automations</CardTitle>
                <CardDescription className="text-sm">Scripts with on/off ramps</CardDescription>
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
