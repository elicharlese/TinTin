import type { Metadata } from "next"
import { redirect } from "next/navigation"

export const metadata: Metadata = {
  title: "Automation Settings - TinTin",
  description: "Configure automated budgeting, portfolio management, and investments",
}

export default function AutomationPage() {
  redirect("/integrations")
}
