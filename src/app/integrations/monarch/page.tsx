import type { Metadata } from "next"
import { redirect } from "next/navigation"

export const metadata: Metadata = {
  title: "Monarch Integration - TinTin",
  description: "Manage your multi-broker portfolio with Monarch integration",
}

export default function MonarchPage() {
  redirect("/integrations")
}
