"use client"

import type React from "react"
import type { ReactNode } from "react"
import { useState, useMemo } from "react"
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
  Brush,
} from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { useChartColors } from "@/hooks/use-chart-colors"
import {
  TrendingUp,
  TrendingDown,
  BarChart3,
  LineChart as LineChartIcon,
  AreaChart as AreaChartIcon,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Filter,
} from "lucide-react"

interface DataPoint {
  date: string
  [key: string]: string | number
}

interface AdvancedChartProps {
  data: DataPoint[]
  title: string
  description?: string
  height?: number
  showBrush?: boolean
  showLegend?: boolean
  showGrid?: boolean
  enableZoom?: boolean
  enableFilter?: boolean
  dataKeys?: string[]
  colors?: string[]
  controlContent?: ReactNode
}

export function AdvancedChart({
  data,
  title,
  description,
  height = 400,
  showBrush = true,
  showLegend = true,
  showGrid = true,
  enableZoom = true,
  enableFilter = true,
  dataKeys,
  colors,
  controlContent,
}: AdvancedChartProps) {
  const { categorical } = useChartColors()
  const [chartType, setChartType] = useState<"line" | "area" | "bar">("line")
  const [zoomLevel, setZoomLevel] = useState(1)
  const [selectedKeys, setSelectedKeys] = useState<string[]>([])
  const [dateRange, setDateRange] = useState<{ start: number; end: number } | null>(null)

  // Get all available data keys (excluding date)
  const availableKeys = useMemo(() => {
    if (dataKeys) return dataKeys
    if (data.length === 0) return []
    return Object.keys(data[0]).filter(key => key !== 'date')
  }, [data, dataKeys])

  // Initialize selected keys
  const displayKeys = useMemo(() => {
    if (selectedKeys.length === 0) {
      return availableKeys.slice(0, 5) // Show first 5 by default
    }
    return selectedKeys
  }, [selectedKeys, availableKeys])

  // Filter data based on date range
  const filteredData = useMemo(() => {
    if (!dateRange || !data.length) return data
    return data.slice(dateRange.start, dateRange.end + 1)
  }, [data, dateRange])

  // Chart colors
  const chartColors = colors || categorical

  // Custom tooltip
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-background border border-border rounded-lg p-3 shadow-lg">
          <p className="font-medium text-sm mb-2">{`Date: ${label}`}</p>
          {payload.map((entry: any, index: number) => (
            <div key={index} className="flex items-center gap-2 text-sm">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              <span className="font-medium">{entry.dataKey}:</span>
              <span>{typeof entry.value === 'number' ? entry.value.toLocaleString() : entry.value}</span>
            </div>
          ))}
        </div>
      )
    }
    return null
  }

  // Handle zoom
  const handleZoomIn = () => {
    setZoomLevel(prev => Math.min(prev + 0.5, 3))
  }

  const handleZoomOut = () => {
    setZoomLevel(prev => Math.max(prev - 0.5, 0.5))
  }

  const handleResetZoom = () => {
    setZoomLevel(1)
    setDateRange(null)
  }

  // Handle data key selection
  const toggleDataKey = (key: string) => {
    setSelectedKeys(prev => {
      if (prev.includes(key)) {
        return prev.filter(k => k !== key)
      } else {
        return [...prev, key]
      }
    })
  }

  // Render chart based on type
  const renderChart = () => {
    const commonProps = {
      data: filteredData,
      margin: { top: 5, right: 30, left: 20, bottom: 5 },
    }

    const lineProps = displayKeys.map((key, index) => (
      <Line
        key={key}
        type="monotone"
        dataKey={key}
        stroke={chartColors[index % chartColors.length]}
        strokeWidth={2}
        dot={{ r: 3 }}
        activeDot={{ r: 5 }}
      />
    ))

    const areaProps = displayKeys.map((key, index) => (
      <Area
        key={key}
        type="monotone"
        dataKey={key}
        stackId="1"
        stroke={chartColors[index % chartColors.length]}
        fill={chartColors[index % chartColors.length]}
        fillOpacity={0.6}
      />
    ))

    const barProps = displayKeys.map((key, index) => (
      <Bar
        key={key}
        dataKey={key}
        fill={chartColors[index % chartColors.length]}
      />
    ))

    switch (chartType) {
      case "area":
        return (
          <AreaChart {...commonProps}>
            {showGrid && <CartesianGrid strokeDasharray="3 3" />}
            <XAxis dataKey="date" />
            <YAxis />
            {showLegend && <Legend />}
            <Tooltip content={<CustomTooltip />} />
            {areaProps}
            {showBrush && <Brush />}
          </AreaChart>
        )
      case "bar":
        return (
          <BarChart {...commonProps}>
            {showGrid && <CartesianGrid strokeDasharray="3 3" />}
            <XAxis dataKey="date" />
            <YAxis />
            {showLegend && <Legend />}
            <Tooltip content={<CustomTooltip />} />
            {barProps}
            {showBrush && <Brush />}
          </BarChart>
        )
      default:
        return (
          <LineChart {...commonProps}>
            {showGrid && <CartesianGrid strokeDasharray="3 3" />}
            <XAxis dataKey="date" />
            <YAxis />
            {showLegend && <Legend />}
            <Tooltip content={<CustomTooltip />} />
            {lineProps}
            {showBrush && <Brush />}
          </LineChart>
        )
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <CardTitle className="flex items-center gap-2">
              {title}
              {displayKeys.some(key => {
                const values = filteredData.map(d => d[key] as number)
                const first = values[0] || 0
                const last = values[values.length - 1] || 0
                return last > first
              }) && <TrendingUp className="h-5 w-5 text-green-500" />}
              {displayKeys.some(key => {
                const values = filteredData.map(d => d[key] as number)
                const first = values[0] || 0
                const last = values[values.length - 1] || 0
                return last < first
              }) && <TrendingDown className="h-5 w-5 text-red-500" />}
            </CardTitle>
            {description && <CardDescription>{description}</CardDescription>}
          </div>

          <div className="flex flex-wrap gap-2">
            {/* Chart Type Selector */}
            <div className="flex rounded-md border">
              <Button
                variant={chartType === "line" ? "default" : "ghost"}
                size="sm"
                onClick={() => setChartType("line")}
                className="rounded-r-none"
              >
                <LineChartIcon className="h-4 w-4" />
              </Button>
              <Button
                variant={chartType === "area" ? "default" : "ghost"}
                size="sm"
                onClick={() => setChartType("area")}
                className="rounded-none"
              >
                <AreaChartIcon className="h-4 w-4" />
              </Button>
              <Button
                variant={chartType === "bar" ? "default" : "ghost"}
                size="sm"
                onClick={() => setChartType("bar")}
                className="rounded-l-none"
              >
                <BarChart3 className="h-4 w-4" />
              </Button>
            </div>

            {/* Zoom Controls */}
            {enableZoom && (
              <div className="flex rounded-md border">
                <Button variant="ghost" size="sm" onClick={handleZoomOut}>
                  <ZoomOut className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm" onClick={handleResetZoom}>
                  <RotateCcw className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm" onClick={handleZoomIn}>
                  <ZoomIn className="h-4 w-4" />
                </Button>
              </div>
            )}

            {/* Data Key Filter */}
            {enableFilter && availableKeys.length > 1 && (
              <Select>
                <SelectTrigger className="w-[140px]">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Filter data" />
                </SelectTrigger>
                <SelectContent>
                  {availableKeys.map(key => (
                    <div key={key} className="flex items-center space-x-2 p-2">
                      <input
                        type="checkbox"
                        checked={displayKeys.includes(key)}
                        onChange={() => toggleDataKey(key)}
                        className="rounded"
                      />
                      <label className="text-sm">{key}</label>
                    </div>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
        </div>

        {/* Active Filters */}
        {displayKeys.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {displayKeys.map((key, index) => (
              <Badge key={key} variant="secondary" className="text-xs">
                <div
                  className="w-2 h-2 rounded-full mr-1"
                  style={{ backgroundColor: chartColors[index % chartColors.length] }}
                />
                {key}
              </Badge>
            ))}
          </div>
        )}
      </CardHeader>

      <CardContent>
        {controlContent && <div className="mb-4">{controlContent}</div>}
        <div style={{ height: height * zoomLevel }} className="w-full">
          <ResponsiveContainer width="100%" height="100%">
            {renderChart()}
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}