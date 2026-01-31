import { NextRequest, NextResponse } from "next/server"
import { getUserFromRequest } from "@/lib/auth-utils"
import { ApiError } from "@/lib/api-utils"
import { isSupabaseConfigured, supabaseAdmin } from "@/lib/supabase"

const MAX_FILE_SIZE = 5 * 1024 * 1024
const FALLBACK_AVATARS = new Map<string, string>()
const STORAGE_BUCKET = process.env.NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET ?? "avatars"

export async function POST(request: NextRequest) {
  try {
    const user = await getUserFromRequest(request)
    if (!user) {
      return NextResponse.json({ success: false, error: "Authentication required" }, { status: 401 })
    }

    const formData = (await request.formData()) as unknown as globalThis.FormData
    const file = formData.get("avatar")

    if (!(file instanceof File)) {
      return NextResponse.json({ success: false, error: "Avatar file is required" }, { status: 400 })
    }
    if (!file.type.startsWith("image/")) {
      return NextResponse.json({ success: false, error: "Only image uploads are supported" }, { status: 400 })
    }
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ success: false, error: "Image must be under 5MB" }, { status: 400 })
    }

    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    if (isSupabaseConfigured) {
      const client = supabaseAdmin()
      const extension = file.type.split("/").pop() ?? "png"
      const objectPath = `avatars/${user.id}.${extension}`

      const { error: uploadError } = await client.storage
        .from(STORAGE_BUCKET)
        .upload(objectPath, buffer, {
          upsert: true,
          contentType: file.type,
        })

      if (uploadError) {
        throw new ApiError("Failed to upload avatar", 500, "STORAGE_UPLOAD_FAILED", uploadError)
      }

      const { data: publicUrlData } = client.storage.from(STORAGE_BUCKET).getPublicUrl(objectPath)
      const avatarUrl = publicUrlData.publicUrl

      const { error: updateError } = await client
        .from("users" as never)
        .update({ avatar_url: avatarUrl } as never)
        .eq("id", user.id)

      if (updateError) {
        throw new ApiError("Failed to update user profile", 500, "USER_UPDATE_FAILED", updateError)
      }

      return NextResponse.json({ success: true, avatarUrl })
    }

    const dataUrl = `data:${file.type};base64,${buffer.toString("base64")}`
    FALLBACK_AVATARS.set(user.id, dataUrl)
    return NextResponse.json({ success: true, avatarUrl: dataUrl })
  } catch (error) {
    if (error instanceof ApiError) {
      return NextResponse.json({ success: false, error: error.message }, { status: error.statusCode })
    }

    console.error("Avatar upload error:", error)
    return NextResponse.json(
      { success: false, error: "Failed to upload avatar" },
      { status: 500 },
    )
  }
}
