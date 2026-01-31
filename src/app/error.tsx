"use client"

import { useEffect } from "react"
import Link from "next/link"
import { Home, LifeBuoy, RotateCcw } from "lucide-react"

import { Button } from "@/components/ui/button"

interface GlobalErrorProps {
  error: Error & { digest?: string }
  reset: () => void
}

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <main className="relative flex min-h-[70vh] items-center justify-center px-6 py-16">
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-muted/40 via-background to-background" aria-hidden />
      <div className="relative isolate flex max-w-3xl flex-col gap-6 rounded-3xl border border-border/60 bg-card/80 p-10 text-center shadow-xl backdrop-blur-lg">
        <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-3xl">
          <div className="absolute -left-10 -top-10 h-40 w-40 rounded-full bg-primary/10 blur-3xl" aria-hidden />
          <div className="absolute -right-16 bottom-0 h-48 w-48 rounded-full bg-emerald-200/30 blur-3xl" aria-hidden />
        </div>

        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <RotateCcw className="h-8 w-8" aria-hidden />
        </div>
        <div className="space-y-2">
          <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">System notice</p>
          <h1 className="text-3xl font-semibold text-foreground">Something went wrong</h1>
          <p className="text-muted-foreground">
            We couldn&apos;t complete this request. You can retry, head back to the dashboard, or let us know so we can fix it.
          </p>
          {error?.digest && <p className="text-xs text-muted-foreground/80">Error ID: {error.digest}</p>}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button variant="default" onClick={() => reset()} className="gap-2">
            <RotateCcw className="h-4 w-4" aria-hidden />
            Retry
          </Button>
          <Button variant="secondary" asChild className="gap-2">
            <Link href="/app">
              <Home className="h-4 w-4" aria-hidden />
              Go to dashboard
            </Link>
          </Button>
          <Button variant="outline" asChild className="gap-2">
            <Link href="/help">
              <LifeBuoy className="h-4 w-4" aria-hidden />
              Contact support
            </Link>
          </Button>
        </div>
      </div>
    </main>
  )
}
