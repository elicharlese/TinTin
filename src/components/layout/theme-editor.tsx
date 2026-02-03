"use client"

import React, { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Palette,
  Save,
  RotateCcw,
  Eye,
  Copy,
  CheckCircle,
  AlertTriangle,
  Settings,
  Droplet,
  Type,
  Layout
} from "lucide-react"
import { ThemeConfig, predefinedThemes, defaultCustomTheme, applyThemeToCSS, saveCustomTheme, loadCustomTheme } from "@/lib/themes"
import { useToast } from "@/hooks/use-toast"

interface ColorPickerProps {
  label: string
  value: string
  onChange: (value: string) => void
  description?: string
}

function ColorPicker({ label, value, onChange, description }: ColorPickerProps) {
  const [hsl, setHsl] = useState(() => {
    const parts = value.split(" ")
    return {
      h: parseInt(parts[0]),
      s: parseInt(parts[1]),
      l: parseInt(parts[2])
    }
  })

  useEffect(() => {
    const parts = value.split(" ")
    const next = {
      h: parseInt(parts[0]),
      s: parseInt(parts[1]),
      l: parseInt(parts[2])
    }

    setHsl((prev) =>
      prev.h === next.h && prev.s === next.s && prev.l === next.l
        ? prev
        : next,
    )
  }, [value])

  useEffect(() => {
    const newValue = `${hsl.h} ${hsl.s}% ${hsl.l}%`
    if (newValue !== value) {
      onChange(newValue)
    }
  }, [hsl, onChange, value])

  const hslToHex = (h: number, s: number, l: number) => {
    const sDecimal = s / 100
    const lDecimal = l / 100
    const c = (1 - Math.abs(2 * lDecimal - 1)) * sDecimal
    const x = c * (1 - Math.abs((h / 60) % 2 - 1))
    const m = lDecimal - c / 2

    let r = 0, g = 0, b = 0

    if (0 <= h && h < 60) {
      r = c; g = x; b = 0
    } else if (60 <= h && h < 120) {
      r = x; g = c; b = 0
    } else if (120 <= h && h < 180) {
      r = 0; g = c; b = x
    } else if (180 <= h && h < 240) {
      r = 0; g = x; b = c
    } else if (240 <= h && h < 300) {
      r = x; g = 0; b = c
    } else if (300 <= h && h < 360) {
      r = c; g = 0; b = x
    }

    r = Math.round((r + m) * 255)
    g = Math.round((g + m) * 255)
    b = Math.round((b + m) * 255)

    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label className="text-sm font-medium">{label}</Label>
        <div className="flex items-center gap-2">
          <div
            className="w-6 h-6 rounded border-2 border-border"
            style={{ backgroundColor: `hsl(${hsl.h} ${hsl.s}% ${hsl.l}%)` }}
          />
          <code className="text-xs text-muted-foreground">{value}</code>
        </div>
      </div>
      {description && <p className="text-xs text-muted-foreground">{description}</p>}

      <div className="grid grid-cols-3 gap-3">
        <div className="space-y-2">
          <Label className="text-xs">Hue</Label>
          <Slider
            value={[hsl.h]}
            onValueChange={([h]) => setHsl(prev => ({ ...prev, h }))}
            max={360}
            step={1}
            className="w-full"
          />
          <div className="text-xs text-center text-muted-foreground">{hsl.h}°</div>
        </div>
        <div className="space-y-2">
          <Label className="text-xs">Saturation</Label>
          <Slider
            value={[hsl.s]}
            onValueChange={([s]) => setHsl(prev => ({ ...prev, s }))}
            max={100}
            step={1}
            className="w-full"
          />
          <div className="text-xs text-center text-muted-foreground">{hsl.s}%</div>
        </div>
        <div className="space-y-2">
          <Label className="text-xs">Lightness</Label>
          <Slider
            value={[hsl.l]}
            onValueChange={([l]) => setHsl(prev => ({ ...prev, l }))}
            max={100}
            step={1}
            className="w-full"
          />
          <div className="text-xs text-center text-muted-foreground">{hsl.l}%</div>
        </div>
      </div>
    </div>
  )
}

interface ThemeEditorProps {
  currentTheme: ThemeConfig
  onThemeChange: (theme: ThemeConfig) => void
  onSave: (theme: ThemeConfig) => void
}

export function ThemeEditor({ currentTheme, onThemeChange, onSave }: ThemeEditorProps) {
  const [editedTheme, setEditedTheme] = useState<ThemeConfig>(currentTheme)
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    setEditedTheme(currentTheme)
    setHasUnsavedChanges(false)
  }, [currentTheme])

  const updateColor = (key: keyof ThemeConfig['colors'], value: string) => {
    setEditedTheme(prev => ({
      ...prev,
      colors: {
        ...prev.colors,
        [key]: value
      }
    }))
    setHasUnsavedChanges(true)
  }

  const updateRadius = (value: string) => {
    setEditedTheme(prev => ({
      ...prev,
      radius: value
    }))
    setHasUnsavedChanges(true)
  }

  const updateLabel = (value: string) => {
    setEditedTheme(prev => ({
      ...prev,
      label: value || 'Custom',
    }))
    setHasUnsavedChanges(true)
  }

  const updateDescription = (value: string) => {
    setEditedTheme(prev => ({
      ...prev,
      description: value || 'Your personalized theme',
    }))
    setHasUnsavedChanges(true)
  }

  const handleSave = () => {
    onSave(editedTheme)
    setHasUnsavedChanges(false)
    toast({
      title: "Theme saved!",
      description: "Your custom theme has been saved and applied.",
    })
  }

  const handleReset = () => {
    setEditedTheme(defaultCustomTheme)
    setHasUnsavedChanges(true)
  }

  const handlePreview = () => {
    applyThemeToCSS(editedTheme)
  }

  const colorGroups = {
    backgrounds: [
      { key: 'background' as const, label: 'Background', description: 'Main background color' },
      { key: 'foreground' as const, label: 'Foreground', description: 'Primary text color' },
      { key: 'card' as const, label: 'Card Background', description: 'Card and panel backgrounds' },
      { key: 'card-foreground' as const, label: 'Card Text', description: 'Text on cards' },
    ],
    interactive: [
      { key: 'primary' as const, label: 'Primary', description: 'Main brand color' },
      { key: 'primary-foreground' as const, label: 'Primary Text', description: 'Text on primary elements' },
      { key: 'secondary' as const, label: 'Secondary', description: 'Secondary actions' },
      { key: 'accent' as const, label: 'Accent', description: 'Highlight color' },
    ],
    semantic: [
      { key: 'success' as const, label: 'Success', description: 'Success states and confirmations' },
      { key: 'warning' as const, label: 'Warning', description: 'Warning and caution states' },
      { key: 'destructive' as const, label: 'Destructive', description: 'Error and danger states' },
      { key: 'muted' as const, label: 'Muted', description: 'Subtle backgrounds and borders' },
    ],
    ui: [
      { key: 'border' as const, label: 'Border', description: 'Borders and dividers' },
      { key: 'input' as const, label: 'Input', description: 'Form input backgrounds' },
      { key: 'ring' as const, label: 'Focus Ring', description: 'Focus indicators' },
    ]
  }

  return (
    <Card className="w-full max-w-4xl">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Palette className="h-5 w-5" />
              Theme Editor
            </CardTitle>
            <CardDescription>
              Customize your theme colors, spacing, and design tokens
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            {hasUnsavedChanges && (
              <Badge variant="outline" className="text-amber-600">
                <AlertTriangle className="h-3 w-3 mr-1" />
                Unsaved changes
              </Badge>
            )}
            <Button variant="outline" size="sm" onClick={handlePreview}>
              <Eye className="h-4 w-4 mr-2" />
              Preview
            </Button>
            <Button variant="outline" size="sm" onClick={handleReset}>
              <RotateCcw className="h-4 w-4 mr-2" />
              Reset
            </Button>
            <Button size="sm" onClick={handleSave} disabled={!hasUnsavedChanges}>
              <Save className="h-4 w-4 mr-2" />
              Save Theme
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="theme-label">Theme Name</Label>
            <Input
              id="theme-label"
              value={editedTheme.label}
              onChange={(e) => updateLabel(e.target.value)}
              placeholder="e.g. Ocean Dawn"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="theme-description">Description</Label>
            <Input
              id="theme-description"
              value={editedTheme.description}
              onChange={(e) => updateDescription(e.target.value)}
              placeholder="Short description for this theme"
            />
          </div>
        </div>

        <Tabs defaultValue="colors" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="colors" className="flex items-center gap-2">
              <Droplet className="h-4 w-4" />
              Colors
            </TabsTrigger>
            <TabsTrigger value="typography" className="flex items-center gap-2">
              <Type className="h-4 w-4" />
              Typography
            </TabsTrigger>
            <TabsTrigger value="layout" className="flex items-center gap-2">
              <Layout className="h-4 w-4" />
              Layout
            </TabsTrigger>
          </TabsList>

          <TabsContent value="colors" className="space-y-6">
            {Object.entries(colorGroups).map(([groupName, colors]) => (
              <div key={groupName} className="space-y-4">
                <h3 className="text-lg font-semibold capitalize">{groupName}</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {colors.map(({ key, label, description }) => (
                    <ColorPicker
                      key={key}
                      label={label}
                      value={editedTheme.colors[key]}
                      onChange={(value) => updateColor(key, value)}
                      description={description}
                    />
                  ))}
                </div>
              </div>
            ))}
          </TabsContent>

          <TabsContent value="typography" className="space-y-6">
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Font Family</h3>
              <div className="space-y-2">
                <Label htmlFor="font-family">Font Family</Label>
                <Select
                  value={editedTheme.font || 'var(--font-quicksand)'}
                  onValueChange={(value) => {
                    setEditedTheme(prev => ({
                      ...prev,
                      font: value === 'default' ? undefined : value
                    }))
                    setHasUnsavedChanges(true)
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="default">Default (Quicksand)</SelectItem>
                    <SelectItem value="Inter, sans-serif">Inter</SelectItem>
                    <SelectItem value="system-ui, sans-serif">System UI</SelectItem>
                    <SelectItem value="'Segoe UI', sans-serif">Segoe UI</SelectItem>
                    <SelectItem value="'Roboto', sans-serif">Roboto</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="layout" className="space-y-6">
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Border Radius</h3>
              <div className="space-y-2">
                <Label>Border Radius: {editedTheme.radius}</Label>
                <Slider
                  value={[parseFloat(editedTheme.radius)]}
                  onValueChange={([value]) => updateRadius(`${value}rem`)}
                  max={1.5}
                  min={0}
                  step={0.125}
                  className="w-full"
                />
                <div className="flex gap-2">
                  {[0, 0.25, 0.5, 0.75, 1].map((radius) => (
                    <Button
                      key={radius}
                      variant={editedTheme.radius === `${radius}rem` ? "default" : "outline"}
                      size="sm"
                      onClick={() => updateRadius(`${radius}rem`)}
                    >
                      {radius}rem
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        {hasUnsavedChanges && (
          <Alert className="mt-6">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              You have unsaved changes. Click &ldquo;Save Theme&rdquo; to persist your customizations.
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  )
}