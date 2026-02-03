"use client"

import React, { useState, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Palette, Settings, Check, Sparkles, Pencil } from "lucide-react"
import { ThemeConfig, predefinedThemes, applyThemeToCSS, saveSelectedTheme, loadSelectedTheme, loadCustomTheme, saveCustomTheme } from "@/lib/themes"
import { ThemeEditor } from "@/components/theme-editor"
import { useTheme } from "next-themes"
import { useAuth } from "@/hooks/use-auth"
import { fetchThemePreference, persistThemePreference, type ThemePreference } from "@/lib/theme-preferences"

const MAX_VISIBLE_THEME_ROWS = 3
const THEME_ROW_HEIGHT_PX = 76

export function ThemeSelector() {
  const { theme: nextTheme, setTheme: setNextTheme } = useTheme()
  const { walletAuthHeaders } = useAuth()
  const [selectedThemeName, setSelectedThemeName] = useState<string>('light')
  const [customTheme, setCustomTheme] = useState<ThemeConfig | null>(null)
  const [isEditorOpen, setIsEditorOpen] = useState(false)
  const [hasSyncedRemote, setHasSyncedRemote] = useState(false)

  const normalizeCustomTheme = useCallback((theme: ThemeConfig): ThemeConfig => ({
    ...theme,
    name: 'custom',
    label: theme.label || 'Custom',
    description: theme.description || 'Your personalized theme',
  }), [])

  const applyThemeFromPreference = useCallback((preference: ThemePreference) => {
    const { selectedTheme, customTheme: remoteCustomTheme } = preference

    setSelectedThemeName(selectedTheme)

    if (remoteCustomTheme) {
      const normalized = normalizeCustomTheme(remoteCustomTheme)
      setCustomTheme(normalized)
      saveCustomTheme(normalized)
    }

    saveSelectedTheme(selectedTheme)

    if (selectedTheme === 'custom' && remoteCustomTheme) {
      applyThemeToCSS(remoteCustomTheme)
      setNextTheme('light')
    } else if (predefinedThemes[selectedTheme]) {
      applyThemeToCSS(predefinedThemes[selectedTheme])
      setNextTheme(selectedTheme === 'dark' ? 'dark' : 'light')
    }
  }, [setNextTheme, normalizeCustomTheme])

  useEffect(() => {
    // Load saved theme preference
    const savedTheme = loadSelectedTheme()
    const savedCustomTheme = loadCustomTheme()

    setSelectedThemeName(savedTheme)
    if (savedCustomTheme) {
      const normalized = normalizeCustomTheme(savedCustomTheme)
      setCustomTheme(normalized)
      // Ensure persisted custom theme also uses normalized metadata
      if (normalized !== savedCustomTheme) {
        saveCustomTheme(normalized)
      }
    } else {
      setCustomTheme(null)
    }

    // Apply the appropriate theme
    if (savedTheme === 'custom' && savedCustomTheme) {
      applyThemeToCSS(normalizeCustomTheme(savedCustomTheme))
      setNextTheme('light') // Use light as base for custom themes
    } else if (predefinedThemes[savedTheme]) {
      applyThemeToCSS(predefinedThemes[savedTheme])
      setNextTheme(savedTheme === 'dark' ? 'dark' : 'light')
    }
  }, [setNextTheme, normalizeCustomTheme])

  useEffect(() => {
    if (!walletAuthHeaders || hasSyncedRemote) return

    let isCancelled = false

    const syncThemePreference = async () => {
      const remotePreference = await fetchThemePreference(walletAuthHeaders)
      if (!isCancelled && remotePreference) {
        applyThemeFromPreference(remotePreference)
        setHasSyncedRemote(true)
      }
    }

    void syncThemePreference()

    return () => {
      isCancelled = true
    }
  }, [walletAuthHeaders, hasSyncedRemote, applyThemeFromPreference])

  const handleThemeSelect = (themeName: string) => {
    setSelectedThemeName(themeName)
    saveSelectedTheme(themeName)

    if (themeName === 'custom' && customTheme) {
      applyThemeToCSS(customTheme)
      setNextTheme('light')
    } else if (predefinedThemes[themeName]) {
      applyThemeToCSS(predefinedThemes[themeName])
      setNextTheme(themeName === 'dark' ? 'dark' : 'light')
    }

    const preference: ThemePreference = {
      selectedTheme: themeName,
      customTheme: themeName === 'custom' ? customTheme ?? undefined : undefined,
    }

    void persistThemePreference(preference, walletAuthHeaders ?? undefined)
  }

  const handleCustomThemeSave = (theme: ThemeConfig) => {
    const customThemePayload = normalizeCustomTheme(theme)

    setCustomTheme(customThemePayload)
    saveCustomTheme(customThemePayload)
    applyThemeToCSS(customThemePayload)
    setSelectedThemeName('custom')
    saveSelectedTheme('custom')

    const preference: ThemePreference = {
      selectedTheme: 'custom',
      customTheme: customThemePayload,
    }

    void persistThemePreference(preference, walletAuthHeaders ?? undefined)
  }

  const getCurrentTheme = (): ThemeConfig => {
    if (selectedThemeName === 'custom' && customTheme) {
      return customTheme
    }
    return predefinedThemes[selectedThemeName] || predefinedThemes.light
  }

  const themeOptions = [
    ...Object.values(predefinedThemes),
    ...(customTheme ? [customTheme] : [])
  ]

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="rounded-full h-7 w-7 relative">
            <Palette className="h-4 w-4" />
            <span className="sr-only">Theme selector</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" sideOffset={5} className="w-64 max-h-[360px] overflow-hidden p-0">
          <DropdownMenuLabel className="flex items-center gap-2 px-3 pt-3 pb-2">
            <Palette className="h-4 w-4" />
            Choose Theme
          </DropdownMenuLabel>
          <DropdownMenuSeparator />

          <div
            className="overflow-y-auto px-1"
            style={{ maxHeight: `${MAX_VISIBLE_THEME_ROWS * THEME_ROW_HEIGHT_PX}px` }}
          >
            {themeOptions.map((theme) => (
              <DropdownMenuItem
                key={theme.name}
                onClick={() => handleThemeSelect(theme.name)}
                className="flex items-center justify-between cursor-pointer rounded-md"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-4 h-4 rounded-full border-2 border-border flex-shrink-0"
                    style={{ backgroundColor: `hsl(${theme.colors.primary})` }}
                  />
                  <div>
                    <div className="font-medium">{theme.label}</div>
                    <div className="text-xs text-muted-foreground">{theme.description}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Pencil className="h-4 w-4" aria-hidden />
                  {selectedThemeName === theme.name && (
                    <Check className="h-4 w-4 text-primary" />
                  )}
                </div>
              </DropdownMenuItem>
            ))}
          </div>

          <DropdownMenuSeparator />

          <Dialog open={isEditorOpen} onOpenChange={setIsEditorOpen}>
            <DialogTrigger asChild>
              <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="flex items-center gap-2 cursor-pointer">
                <Settings className="h-4 w-4" />
                <div>
                  <div className="font-medium">Custom Theme</div>
                  <div className="text-xs text-muted-foreground">Create your own theme</div>
                </div>
                <Sparkles className="h-4 w-4 ml-auto text-primary" />
              </DropdownMenuItem>
            </DialogTrigger>
            <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Theme Editor</DialogTitle>
                <DialogDescription>
                  Customize your theme with full control over colors, typography, and layout.
                </DialogDescription>
              </DialogHeader>
              <ThemeEditor
                currentTheme={getCurrentTheme()}
                onThemeChange={(theme) => {
                  // Preview changes in real-time
                  applyThemeToCSS(theme)
                }}
                onSave={handleCustomThemeSave}
              />
            </DialogContent>
          </Dialog>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  )
}