"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { TinCanLogo } from "@/components/tin-can-logo"
import { WalletButton } from "@/components/wallet-button"
import { cn } from "@/lib/utils"

type LandingNavProps = {
  className?: string
}

export function LandingNav({ className }: LandingNavProps) {
  const pathname = usePathname()

  const links = [
    { href: "/overview", label: "Overview" },
    { href: "/solutions", label: "Solutions" },
    { href: "/budgeting", label: "Budgeting" },
    { href: "/investments", label: "Investments" },
  ]

  return (
    <nav className={cn("w-full border-b border-white/5 bg-background/80 backdrop-blur-xl", className)}>
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2 text-base font-semibold tracking-tight text-foreground">
            <TinCanLogo className="h-7 w-7 text-primary" aria-hidden="true" />
            <span className="hidden sm:inline-block">TinTin</span>
          </Link>
          <div className="hidden sm:flex items-center gap-6 pl-8">
            {links.map(({ href, label }) => {
              const isActive = pathname === href || pathname.startsWith(`${href}/`)

              return (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    "relative inline-flex items-center pr-5 text-sm font-medium transition-all duration-200 group",
                    isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <span>{label}</span>
                  <span className="absolute inset-y-0 right-0 flex items-center">
                    <span
                      className={cn(
                        "block h-1 w-1 rounded-sm bg-primary shadow-[0_0_8px_rgba(16,185,129,0.55)] transition-all duration-300 ease-out",
                        "translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-100",
                        isActive && "translate-x-0 opacity-100",
                      )}
                    />
                  </span>
                </Link>
              )
            })}
          </div>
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
