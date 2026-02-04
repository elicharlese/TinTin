// Environment configuration utilities
export const getEnvVar = (key: string, defaultValue?: string): string => {
  const value = process.env[key]
  if (!value && !defaultValue) {
    if (process.env.NODE_ENV === 'development') {
      console.warn(`Environment variable ${key} is not set`)
      return 'placeholder'
    }
    throw new Error(`Environment variable ${key} is required`)
  }
  return value || defaultValue || 'placeholder'
}

export const isEnvConfigured = (): boolean => {
  // Force fallback in development unless explicitly enabled
  if (process.env.NODE_ENV === 'development' && process.env.SUPABASE_ENABLED !== 'true') {
    return false
  }

  const requiredVars = [
    'NEXT_PUBLIC_SUPABASE_URL',
    'NEXT_PUBLIC_SUPABASE_ANON_KEY',
    'SUPABASE_SERVICE_ROLE_KEY'
  ]

  const invalidValues = new Set([
    'placeholder',
    'your-supabase-url',
    'your-supabase-anon-key',
    'your-supabase-service-role-key',
    'https://placeholder.supabase.co',
    'placeholder-anon-key',
    'placeholder-service-key',
  ])
  
  return requiredVars.every(key => {
    const value = process.env[key]
    return value && !invalidValues.has(value)
  })
}

export const isDemoMode = (): boolean => {
  return process.env.NODE_ENV === 'development' && !isEnvConfigured()
}
