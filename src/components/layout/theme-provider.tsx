"use client"
import { ThemeProvider as NextThemesProvider } from "next-themes"
import type { ThemeProviderProps } from "next-themes"
import { useEffect } from "react"
import { applyThemeToCSS, loadSelectedTheme, loadCustomTheme, predefinedThemes } from "@/lib/themes"

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  useEffect(() => {
    // Apply the saved theme on mount
    const savedTheme = loadSelectedTheme()
    const customTheme = loadCustomTheme()

    if (savedTheme === 'custom' && customTheme) {
      applyThemeToCSS(customTheme)
    } else if (predefinedThemes[savedTheme]) {
      applyThemeToCSS(predefinedThemes[savedTheme])
    }
  }, [])

  return <NextThemesProvider {...props}>{children}</NextThemesProvider>
}

