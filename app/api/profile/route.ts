import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { getUserFromRequest } from "@/lib/auth-utils"
import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase"

// Supabase admin client requires Node.js runtime; define locally for Next.js parsing
export const runtime = "nodejs"

const UpdateProfileSchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  email: z.string().trim().email().optional(),
  phone: z.string().trim().max(40).optional(),
})

export async function PATCH(req: NextRequest) {
  try {
    const user = await getUserFromRequest(req)
    const body = UpdateProfileSchema.safeParse(await req.json().catch(() => null))
    if (!body.success) {
      return NextResponse.json({ success: false, error: "Invalid request" }, { status: 400 })
    }

    const updates = body.data

    if (!isSupabaseConfigured) {
      // In non-supabase/dev environments we still return success so the UI can persist to localStorage.
      return NextResponse.json({ success: true, data: updates })
    }

    if (!user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    const updatesPayload = {
      ...(updates.name !== undefined ? { name: updates.name } : {}),
      ...(updates.email !== undefined ? { email: updates.email } : {}),
      ...(updates.phone !== undefined ? { phone: updates.phone } : {}),
    }

    const client = supabaseAdmin() as any

    const { error } = await client
      .from("users")
      .update(updatesPayload)
      .eq("id", user.id)

    if (error) {
      return NextResponse.json({ success: false, error: "Failed to update profile" }, { status: 500 })
    }

    return NextResponse.json({ success: true, data: updates })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error"
    return NextResponse.json({ success: false, error: message }, { status: 500 })
  }
}
