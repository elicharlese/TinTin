import { createClient } from 'supabase'
import { corsHeaders } from '../_shared/cors.ts'

interface StatusChangeEvent {
  table: 'ads' | 'customers'
  record_id: string
  old_status: string
  new_status: string
  user_id: string
  record_data: any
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

    const { table, record_id, old_status, new_status, user_id, record_data }: StatusChangeEvent = await req.json()

    // Validate required fields
    if (!table || !record_id || !user_id) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields' }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400
        }
      )
    }

    // Get user information for notifications
    const { data: user, error: userError } = await supabase
      .from('users')
      .select('email, name')
      .eq('id', user_id)
      .single()

    if (userError) {
      console.error('Error fetching user:', userError)
    }

    // Create notification based on status change
    let notificationType = 'status_change'
    let title = ''
    let message = ''

    if (table === 'ads') {
      const ad = record_data
      title = `Ad Status Changed: ${ad.title || ad.ad_id}`
      message = `Status changed from ${old_status} to ${new_status}`

      // Specific notifications for ad statuses
      if (new_status === 'Active') {
        notificationType = 'ad_activated'
        message = `Your ad "${ad.title || ad.ad_id}" is now active and running.`
      } else if (new_status === 'Paused') {
        notificationType = 'ad_paused'
        message = `Your ad "${ad.title || ad.ad_id}" has been paused.`
      } else if (new_status === 'Completed') {
        notificationType = 'ad_completed'
        message = `Your ad "${ad.title || ad.ad_id}" campaign has completed.`
      }
    } else if (table === 'customers') {
      const customer = record_data
      title = `Customer Status Changed: ${customer.name}`
      message = `Status changed from ${old_status} to ${new_status}`

      // Specific notifications for customer statuses
      if (new_status === 'Active') {
        notificationType = 'customer_activated'
        message = `Customer ${customer.name} is now active.`
      } else if (new_status === 'Churned') {
        notificationType = 'customer_churned'
        message = `Customer ${customer.name} has churned.`
      }
    }

    // Insert notification
    const { error: notificationError } = await supabase
      .from('alerts')
      .insert({
        user_id,
        type: notificationType,
        title,
        message,
        severity: new_status === 'Active' ? 'info' : 'warning',
        metadata: {
          table,
          record_id,
          old_status,
          new_status,
          record_data
        }
      })

    if (notificationError) {
      console.error('Error creating notification:', notificationError)
    }

    // Here you could add additional notification methods:
    // - Email notifications
    // - Slack/Discord webhooks
    // - Push notifications
    // - SMS alerts

    // For example, Slack webhook:
    const slackWebhook = Deno.env.get('SLACK_WEBHOOK_URL')
    if (slackWebhook && (new_status === 'Active' || new_status === 'Churned')) {
      try {
        await fetch(slackWebhook, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: `${table === 'ads' ? 'Ad' : 'Customer'} Status Update`,
            blocks: [
              {
                type: 'section',
                text: {
                  type: 'mrkdwn',
                  text: `*${title}*\n${message}\n\nUser: ${user?.email || user_id}`
                }
              }
            ]
          })
        })
      } catch (slackError) {
        console.error('Error sending Slack notification:', slackError)
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        notification: {
          type: notificationType,
          title,
          message
        }
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200
      }
    )
  } catch (error) {
    console.error('Status change notification error:', error)
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500
      }
    )
  }
})