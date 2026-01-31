"use client"

import Link from "next/link"
import { ArrowLeft, Home, Search } from "lucide-react"

import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <main className="relative flex min-h-[70vh] items-center justify-center px-6 py-16">
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-muted/30 via-background to-background" aria-hidden />
      <div className="relative isolate flex max-w-3xl flex-col gap-6 rounded-3xl border border-border/60 bg-card/80 p-10 text-center shadow-xl backdrop-blur-lg">
        <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-3xl">
          <div className="absolute -left-12 -top-14 h-44 w-44 rounded-full bg-primary/12 blur-3xl" aria-hidden />
          <div className="absolute -right-10 bottom-0 h-52 w-52 rounded-full bg-emerald-200/30 blur-3xl" aria-hidden />
        </div>

        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Search className="h-8 w-8" aria-hidden />
        </div>
        <div className="space-y-2">
          <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">404</p>
          <h1 className="text-3xl font-semibold text-foreground">Page not found</h1>
          <p className="text-muted-foreground">
            The page you&apos;re looking for doesn&apos;t exist or may have been moved. Let&apos;s get you back on track.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button variant="default" asChild className="gap-2">
            <Link href="/app">
              <Home className="h-4 w-4" aria-hidden />
              Dashboard
            </Link>
          </Button>
          <Button variant="secondary" asChild className="gap-2">
            <Link href="/">
              <ArrowLeft className="h-4 w-4" aria-hidden />
              Homepage
            </Link>
          </Button>
        </div>
      </div>
    </main>
  )
}
