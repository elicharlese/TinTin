import { createClient } from 'supabase'
import { corsHeaders } from '../_shared/cors.ts'

interface HealthCheckResponse {
  status: 'healthy' | 'unhealthy'
  timestamp: string
  services: {
    database: boolean
    auth: boolean
  }
  version?: string
}

Deno.serve(async (req) => {
  // Handle CORS
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    )

    // Check database connectivity
    const { data: dbCheck, error: dbError } = await supabase
      .from('users')
      .select('count', { count: 'exact', head: true })

    // Check auth service
    const { data: authCheck, error: authError } = await supabase.auth.getSession()

    const response: HealthCheckResponse = {
      status: (!dbError && !authError) ? 'healthy' : 'unhealthy',
      timestamp: new Date().toISOString(),
      services: {
        database: !dbError,
        auth: !authError
      }
    }

    return new Response(
      JSON.stringify(response),
      {
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json'
        },
        status: response.status === 'healthy' ? 200 : 503
      }
    )
  } catch (error) {
    console.error('Health check failed:', error)

    const errorResponse: HealthCheckResponse = {
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      services: {
        database: false,
        auth: false
      }
    }

    return new Response(
      JSON.stringify(errorResponse),
      {
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json'
        },
        status: 503
      }
    )
  }
})