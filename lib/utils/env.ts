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
  const requiredVars = [
    'NEXT_PUBLIC_SUPABASE_URL',
    'NEXT_PUBLIC_SUPABASE_ANON_KEY',
    'SUPABASE_SERVICE_ROLE_KEY'
  ]
  
  return requiredVars.every(key => 
    process.env[key] && 
    process.env[key] !== 'placeholder' &&
    process.env[key] !== 'your-supabase-url' &&
    process.env[key] !== 'your-supabase-anon-key' &&
    process.env[key] !== 'your-supabase-service-role-key'
  )
}

export const isDemoMode = (): boolean => {
  return process.env.NODE_ENV === 'development' && !isEnvConfigured()
}
