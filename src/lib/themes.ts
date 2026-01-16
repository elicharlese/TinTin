export interface ThemeConfig {
  name: string
  label: string
  description: string
  colors: {
    // Background colors
    background: string
    foreground: string

    // Card surfaces
    card: string
    'card-foreground': string

    // Popover surfaces
    popover: string
    'popover-foreground': string

    // Primary brand
    primary: string
    'primary-foreground': string

    // Secondary
    secondary: string
    'secondary-foreground': string

    // Muted elements
    muted: string
    'muted-foreground': string

    // Accent
    accent: string
    'accent-foreground': string

    // Semantic colors
    destructive: string
    'destructive-foreground': string
    success: string
    warning: string
    ai: string
    human: string

    // UI elements
    border: string
    input: string
    ring: string

    // Sidebar
    sidebar: string
    'sidebar-foreground': string
    'sidebar-primary': string
    'sidebar-accent': string
    'sidebar-border': string
  }
  radius: string
  font?: string
}

export const predefinedThemes: Record<string, ThemeConfig> = {
  light: {
    name: 'light',
    label: 'Light',
    description: 'Clean and bright theme perfect for daytime use',
    colors: {
      background: '110 15% 97%',
      foreground: '130 24% 22%',
      card: '210 20% 98%',
      'card-foreground': '130 24% 22%',
      popover: '0 0% 100%',
      'popover-foreground': '130 24% 22%',
      primary: '109 24% 54%',
      'primary-foreground': '0 0% 100%',
      secondary: '110 15% 65%',
      'secondary-foreground': '130 24% 22%',
      muted: '110 10% 85%',
      'muted-foreground': '134 22% 34%',
      accent: '110 20% 60%',
      'accent-foreground': '0 0% 100%',
      destructive: '0 84% 50%',
      'destructive-foreground': '0 0% 100%',
      success: '142 76% 50%',
      warning: '48 96% 50%',
      ai: '258 90% 50%',
      human: '217 91% 50%',
      border: '110 10% 90%',
      input: '110 10% 95%',
      ring: '110 25% 49%',
      sidebar: '110 15% 97%',
      'sidebar-foreground': '130 24% 22%',
      'sidebar-primary': '110 25% 49%',
      'sidebar-accent': '110 15% 85%',
      'sidebar-border': '110 10% 90%'
    },
    radius: '0.75rem'
  },

  dark: {
    name: 'dark',
    label: 'Dark',
    description: 'Easy on the eyes for nighttime and low-light environments',
    colors: {
      background: '150 20% 12%',
      foreground: '0 0% 98%',
      card: '150 20% 12%',
      'card-foreground': '0 0% 98%',
      popover: '150 20% 12%',
      'popover-foreground': '0 0% 98%',
      primary: '109 24% 54%',
      'primary-foreground': '0 0% 5%',
      secondary: '110 20% 50%',
      'secondary-foreground': '0 0% 98%',
      muted: '150 15% 20%',
      'muted-foreground': '0 0% 75%',
      accent: '110 25% 65%',
      'accent-foreground': '0 0% 5%',
      destructive: '0 84% 60%',
      'destructive-foreground': '0 0% 100%',
      success: '142 76% 60%',
      warning: '48 96% 60%',
      ai: '258 90% 60%',
      human: '217 91% 60%',
      border: '150 12% 24%',
      input: '150 12% 24%',
      ring: '110 35% 55%',
      sidebar: '150 20% 12%',
      'sidebar-foreground': '0 0% 98%',
      'sidebar-primary': '150 40% 50%',
      'sidebar-accent': '150 15% 20%',
      'sidebar-border': '150 12% 24%'
    },
    radius: '0.75rem'
  },

  'high-contrast': {
    name: 'high-contrast',
    label: 'High Contrast',
    description: 'Maximum contrast for accessibility and visibility',
    colors: {
      background: '0 0% 0%',
      foreground: '0 0% 100%',
      card: '0 0% 5%',
      'card-foreground': '0 0% 100%',
      popover: '0 0% 5%',
      'popover-foreground': '0 0% 100%',
      primary: '45 100% 60%',
      'primary-foreground': '0 0% 100%',
      secondary: '0 0% 30%',
      'secondary-foreground': '0 0% 100%',
      muted: '0 0% 15%',
      'muted-foreground': '0 0% 100%',
      accent: '60 100% 60%',
      'accent-foreground': '0 0% 100%',
      destructive: '0 100% 60%',
      'destructive-foreground': '0 0% 100%',
      success: '120 100% 40%',
      warning: '45 100% 60%',
      ai: '270 100% 70%',
      human: '30 100% 60%',
      border: '0 0% 50%',
      input: '0 0% 10%',
      ring: '45 100% 60%',
      sidebar: '0 0% 5%',
      'sidebar-foreground': '0 0% 100%',
      'sidebar-primary': '45 100% 60%',
      'sidebar-accent': '0 0% 15%',
      'sidebar-border': '0 0% 50%'
    },
    radius: '0.375rem'
  },

  blue: {
    name: 'blue',
    label: 'Blue Ocean',
    description: 'Cool blue tones for a calming, professional look',
    colors: {
      background: '210 40% 98%',
      foreground: '210 40% 15%',
      card: '210 40% 100%',
      'card-foreground': '210 40% 15%',
      popover: '0 0% 100%',
      'popover-foreground': '210 40% 15%',
      primary: '210 85% 55%',
      'primary-foreground': '0 0% 100%',
      secondary: '210 30% 85%',
      'secondary-foreground': '210 40% 15%',
      muted: '210 20% 92%',
      'muted-foreground': '210 15% 45%',
      accent: '210 60% 75%',
      'accent-foreground': '0 0% 100%',
      destructive: '0 84% 50%',
      'destructive-foreground': '0 0% 100%',
      success: '142 76% 50%',
      warning: '48 96% 50%',
      ai: '210 85% 65%',
      human: '210 60% 60%',
      border: '210 20% 88%',
      input: '210 20% 95%',
      ring: '210 85% 55%',
      sidebar: '210 40% 98%',
      'sidebar-foreground': '210 40% 15%',
      'sidebar-primary': '210 85% 55%',
      'sidebar-accent': '210 30% 92%',
      'sidebar-border': '210 20% 88%'
    },
    radius: '0.75rem'
  },

  green: {
    name: 'green',
    label: 'Forest Green',
    description: 'Natural green palette inspired by nature',
    colors: {
      background: '120 20% 97%',
      foreground: '120 20% 15%',
      card: '120 20% 99%',
      'card-foreground': '120 20% 15%',
      popover: '0 0% 100%',
      'popover-foreground': '120 20% 15%',
      primary: '120 60% 45%',
      'primary-foreground': '0 0% 100%',
      secondary: '120 15% 75%',
      'secondary-foreground': '120 20% 15%',
      muted: '120 10% 88%',
      'muted-foreground': '120 10% 40%',
      accent: '120 40% 70%',
      'accent-foreground': '0 0% 100%',
      destructive: '0 84% 50%',
      'destructive-foreground': '0 0% 100%',
      success: '120 60% 45%',
      warning: '48 96% 50%',
      ai: '120 60% 55%',
      human: '120 40% 50%',
      border: '120 10% 85%',
      input: '120 10% 92%',
      ring: '120 60% 45%',
      sidebar: '120 20% 97%',
      'sidebar-foreground': '120 20% 15%',
      'sidebar-primary': '120 60% 45%',
      'sidebar-accent': '120 15% 88%',
      'sidebar-border': '120 10% 85%'
    },
    radius: '0.75rem'
  },

  purple: {
    name: 'purple',
    label: 'Royal Purple',
    description: 'Elegant purple tones for a sophisticated feel',
    colors: {
      background: '270 30% 97%',
      foreground: '270 30% 15%',
      card: '270 30% 99%',
      'card-foreground': '270 30% 15%',
      popover: '0 0% 100%',
      'popover-foreground': '270 30% 15%',
      primary: '270 70% 55%',
      'primary-foreground': '0 0% 100%',
      secondary: '270 20% 80%',
      'secondary-foreground': '270 30% 15%',
      muted: '270 15% 90%',
      'muted-foreground': '270 15% 40%',
      accent: '270 50% 75%',
      'accent-foreground': '0 0% 100%',
      destructive: '0 84% 50%',
      'destructive-foreground': '0 0% 100%',
      success: '142 76% 50%',
      warning: '48 96% 50%',
      ai: '270 70% 65%',
      human: '270 50% 60%',
      border: '270 15% 85%',
      input: '270 15% 92%',
      ring: '270 70% 55%',
      sidebar: '270 30% 97%',
      'sidebar-foreground': '270 30% 15%',
      'sidebar-primary': '270 70% 55%',
      'sidebar-accent': '270 20% 88%',
      'sidebar-border': '270 15% 85%'
    },
    radius: '0.75rem'
  }
}

export const defaultCustomTheme: ThemeConfig = {
  name: 'custom',
  label: 'Custom',
  description: 'Your personalized theme',
  colors: {
    background: '110 15% 97%',
    foreground: '130 24% 22%',
    card: '210 20% 98%',
    'card-foreground': '130 24% 22%',
    popover: '0 0% 100%',
    'popover-foreground': '130 24% 22%',
    primary: '109 24% 54%',
    'primary-foreground': '0 0% 100%',
    secondary: '110 15% 65%',
    'secondary-foreground': '130 24% 22%',
    muted: '110 10% 85%',
    'muted-foreground': '134 22% 34%',
    accent: '110 20% 60%',
    'accent-foreground': '0 0% 100%',
    destructive: '0 84% 50%',
    'destructive-foreground': '0 0% 100%',
    success: '142 76% 50%',
    warning: '48 96% 50%',
    ai: '258 90% 50%',
    human: '217 91% 50%',
    border: '110 10% 90%',
    input: '110 10% 95%',
    ring: '110 25% 49%',
    sidebar: '110 15% 97%',
    'sidebar-foreground': '130 24% 22%',
    'sidebar-primary': '110 25% 49%',
    'sidebar-accent': '110 15% 85%',
    'sidebar-border': '110 10% 90%'
  },
  radius: '0.75rem'
}

export function applyThemeToCSS(theme: ThemeConfig) {
  const root = document.documentElement

  // Apply colors
  Object.entries(theme.colors).forEach(([key, value]) => {
    root.style.setProperty(`--${key}`, value)
  })

  // Apply radius
  root.style.setProperty('--radius', theme.radius)

  // Apply font if specified
  if (theme.font) {
    root.style.setProperty('--font-family', theme.font)
  }
}

export function saveCustomTheme(theme: ThemeConfig) {
  if (typeof window !== 'undefined') {
    localStorage.setItem('tintin-custom-theme', JSON.stringify(theme))
  }
}

export function loadCustomTheme(): ThemeConfig | null {
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem('tintin-custom-theme')
    return saved ? JSON.parse(saved) : null
  }
  return null
}

export function saveSelectedTheme(themeName: string) {
  if (typeof window !== 'undefined') {
    localStorage.setItem('tintin-selected-theme', themeName)
  }
}

export function loadSelectedTheme(): string {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('tintin-selected-theme') || 'light'
  }
  return 'light'
}