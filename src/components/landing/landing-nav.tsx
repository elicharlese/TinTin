"use client"

import Link from "next/link"
import { TinCanLogo } from "@/components/tin-can-logo"
import { WalletButton } from "@/components/wallet-button"
import { cn } from "@/lib/utils"

type LandingNavProps = {
  className?: string
}

export function LandingNav({ className }: LandingNavProps) {
  return (
    <nav className={cn("w-full border-b border-white/5 bg-background/80 backdrop-blur-xl", className)}>
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2 text-base font-semibold tracking-tight text-foreground">
            <TinCanLogo className="h-7 w-7 text-primary" aria-hidden="true" />
            <span className="hidden sm:inline-block">TinTin</span>
            <span className="sr-only">TinTin Home</span>
          </Link>
          <Link
            href="/features"
            className="hidden sm:inline-block text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            Features
          </Link>
          <Link
            href="/investments"
            className="hidden sm:inline-block text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            Investments
          </Link>
        </div>
        <WalletButton
          forceWallet="Solflare"
          size="sm"
          variant="outline"
          className="h-9 rounded-full border border-border/60 bg-card/80 px-5 text-sm font-semibold text-foreground transition-all duration-200 hover:border-primary hover:bg-primary/10 hover:text-primary active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        />
      </div>
    </nav>
  )
}
