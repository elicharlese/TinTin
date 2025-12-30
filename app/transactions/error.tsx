"use client"

import { useEffect } from "react"
import { Button } from "@/components/ui/button"

interface TransactionsErrorProps {
  error: Error & { digest?: string }
  reset: () => void
}

export default function TransactionsError({ error, reset }: TransactionsErrorProps) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
      <div>
        <p className="text-sm uppercase tracking-wide text-muted-foreground">Transactions</p>
        <h1 className="mt-2 text-2xl font-semibold">Something went wrong</h1>
        <p className="mt-2 text-muted-foreground">
          We couldn&apos;t load your transactions just now. Please try again.
        </p>
        {error?.digest && <p className="mt-1 text-xs text-muted-foreground">Error ID: {error.digest}</p>}
      </div>
      <div className="flex gap-3">
        <Button variant="secondary" onClick={() => reset()}>
          Retry
        </Button>
        <Button variant="outline" onClick={() => window.location.reload()}>
          Refresh Page
        </Button>
      </div>
    </div>
  )
}
