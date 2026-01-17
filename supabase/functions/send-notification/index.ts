import { createClient } from 'supabase'
import { corsHeaders } from '../_shared/cors.ts'

interface NotificationRequest {
  userId: string
  type: 'budget_exceeded' | 'low_balance' | 'goal_reached' | 'unusual_spending' | 'bill_reminder'
  title: string
  message: string
  severity?: 'info' | 'warning' | 'error'
  metadata?: Record<string, any>
}

Deno.serve(async (req) => {
  // Handle CORS
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const { userId, type, title, message, severity = 'info', metadata }: NotificationRequest = await req.json()

    // Validate required fields
    if (!userId || !type || !title || !message) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: userId, type, title, message' }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400
        }
      )
    }

    // Insert notification
    const { data, error } = await supabase
      .from('alerts')
      .insert({
        user_id: userId,
        type,
        title,
        message,
        severity,
        metadata: metadata || {}
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating notification:', error)
      return new Response(
        JSON.stringify({ error: 'Failed to create notification' }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 500
        }
      )
    }

    // Here you could add additional notification methods like email, push notifications, etc.
    // For now, we'll just return success

    return new Response(
      JSON.stringify({
        success: true,
        notification: data
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200
      }
    )
  } catch (error) {
    console.error('Notification error:', error)
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500
      }
    )
  }
})