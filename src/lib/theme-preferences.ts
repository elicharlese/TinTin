import type { ThemeConfig } from "@/lib/themes"

export type ThemePreference = {
  selectedTheme: string
  customTheme?: ThemeConfig | null
}

const USER_DATA_ENDPOINT = "/api/user/data"

export async function fetchThemePreference(headers?: Record<string, string>): Promise<ThemePreference | null> {
  if (!headers) return null

  try {
    const res = await fetch(USER_DATA_ENDPOINT, { headers, cache: "no-store" })
    if (!res.ok) return null

    const data = (await res.json()) as { themePreference?: ThemePreference }
    return data.themePreference ?? null
  } catch (error) {
    console.warn("Failed to fetch theme preference", error)
    return null
  }
}

export async function persistThemePreference(
  preference: ThemePreference,
  headers?: Record<string, string>,
): Promise<void> {
  if (!headers) return

  try {
    await fetch(USER_DATA_ENDPOINT, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        ...headers,
      },
      body: JSON.stringify({ dataType: "themePreference", data: preference }),
    })
  } catch (error) {
    console.warn("Failed to save theme preference", error)
  }
}
