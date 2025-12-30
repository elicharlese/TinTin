"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { AlertsDropdown } from "@/components/alerts-dropdown"
import { ThemeToggle } from "@/components/theme-toggle"
import { UserMenu } from "@/components/user-menu"
import { WalletButton } from "@/components/wallet-button"
import { cn } from "@/lib/utils"
import { useIsMobile } from "@/hooks/use-mobile"
import { useSearchStore } from "@/hooks/use-search-store"
import type { SearchResult } from "@/hooks/use-search-store"
import { CalendarClock, CornerUpRight, ExternalLink, Search, X } from "lucide-react"
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { useAuth } from "@/hooks/use-auth"

export function Header() {
  const pathname = usePathname()
  const router = useRouter()
  const isMobile = useIsMobile()
  const { user } = useAuth()
  const [isSearching, setIsSearching] = useState(false)
  const [selectedResult, setSelectedResult] = useState<SearchResult | null>(null)
  const { query, results, setQuery, clearSearch } = useSearchStore()
  const searchInputRef = useRef<HTMLInputElement>(null)
  const searchAnchorRef = useRef<HTMLDivElement>(null)
  const initialSuggestions = useMemo(
    () => [
      "Cash flow last month",
      "Large expenses",
      "Subscriptions",
      "Upcoming goals",
      "Uncategorized transactions",
    ],
    [],
  )
  const [panelPosition, setPanelPosition] = useState({ top: 0, left: 0, width: 0 })

  const handleCloseSearch = useCallback(() => {
    setIsSearching(false)
    clearSearch()
  }, [clearSearch])

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl+K or Cmd+K to focus search
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault()
        setIsSearching(true)
        setTimeout(() => {
          searchInputRef.current?.focus()
        }, 0)
      }

      // Escape to clear search
      if (e.key === "Escape" && isSearching) {
        handleCloseSearch()
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [isSearching, handleCloseSearch])

  useEffect(() => {
    if (results.length > 0) {
      setSelectedResult(results[0])
    } else {
      setSelectedResult(null)
    }
  }, [results])

  useLayoutEffect(() => {
    if (!isSearching) return

    const updatePosition = () => {
      if (!searchAnchorRef.current) return
      const rect = searchAnchorRef.current.getBoundingClientRect()
      const width = Math.min(window.innerWidth - 32, 960)
      const left = Math.min(Math.max(rect.left + rect.width / 2 - width / 2, 16), window.innerWidth - width - 16)
      const top = Math.max(16, rect.top - 8)
      setPanelPosition({ top, left, width })
    }

    updatePosition()
    window.addEventListener("resize", updatePosition)
    window.addEventListener("scroll", updatePosition, true)
    return () => {
      window.removeEventListener("resize", updatePosition)
      window.removeEventListener("scroll", updatePosition, true)
    }
  }, [isSearching])

  // Don't show header on landing page
  if (pathname === "/") return null

  const handleResultClick = (url: string) => {
    router.push(url)
    handleCloseSearch()
  }

  return (
    <header
      className={cn(
        "sticky top-0 z-30 mt-2.5 flex h-12 w-full items-center justify-between bg-sidebar text-sidebar-foreground px-3 md:px-5 transition-colors",
        !isSearching && "backdrop-blur-xl",
      )}
    >
      <div className="flex items-center gap-2 md:gap-4">{/* Empty space where logo used to be */}</div>

      <div className="flex-1 mx-2 max-w-sm relative pt-[5px]" ref={searchAnchorRef}>
        <Button
          variant="outline"
          size="sm"
          className={cn(
            "h-8 w-full rounded-full justify-start text-muted-foreground text-sm transition-all",
            isSearching && "border-primary/60 text-primary",
          )}
          onClick={() => {
            setIsSearching(true)
            setTimeout(() => searchInputRef.current?.focus(), 0)
          }}
        >
          <Search className="mr-2 h-4 w-4" />
          <span className="hidden sm:inline">
            {query ? `Searching “${query}”` : "Search transactions, accounts, goals..."}
          </span>
          <kbd className="pointer-events-none ml-auto hidden h-4 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[11px] sm:flex">
            <span className="text-xs">⌘</span>K
          </kbd>
        </Button>
      </div>

      <div className="flex items-center gap-1 md:gap-2.5 pt-[5px]">
        <WalletButton forceWallet={user?.walletAddress} />
        <AlertsDropdown />
        <ThemeToggle />
        <UserMenu />
      </div>

      {isSearching && (
        <>
          <div className="fixed inset-0 z-40 bg-black/45" onClick={handleCloseSearch} />
          <div
            className="fixed z-50 transition-all duration-200 ease-out"
            style={
              panelPosition.width
                ? {
                    top: panelPosition.top,
                    left: panelPosition.left,
                    width: panelPosition.width,
                  }
                : {
                    top: 96,
                    left: "50%",
                    width: "min(90vw, 960px)",
                    transform: "translateX(-50%)",
                  }
            }
          >
            <div className="rounded-[32px] border border-border/60 bg-sidebar/95 shadow-2xl ring-1 ring-black/5">
              <div className="flex items-center gap-3 border-b border-border/50 px-5 py-4">
                <div className="relative flex-1">
                  <Input
                    ref={searchInputRef}
                    type="text"
                    placeholder="Search by description, account, category, amount..."
                    className="h-12 rounded-2xl border-2 border-primary/30 bg-background/70 pl-11 pr-11 text-base focus-visible:ring-0 focus-visible:border-primary"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    autoFocus
                  />
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-primary" />
                  {query && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute right-3 top-1/2 -translate-y-1/2 h-8 w-8 rounded-full"
                      onClick={() => {
                        clearSearch()
                        searchInputRef.current?.focus()
                      }}
                    >
                      <X className="h-4 w-4" />
                      <span className="sr-only">Clear search</span>
                    </Button>
                  )}
                </div>
                <Button variant="ghost" size="sm" onClick={handleCloseSearch} className="text-muted-foreground">
                  Close
                </Button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] divide-y lg:divide-y-0 lg:divide-x divide-border/60">
                <div className="max-h-[60vh] overflow-y-auto">
                  <div className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    {results.length ? "Matches" : "Suggestions"}
                  </div>
                  {results.length > 0 ? (
                    results.map((result) => {
                      const isSelected = selectedResult?.id === result.id && selectedResult.type === result.type
                      return (
                        <button
                          key={`${result.type}-${result.id}`}
                          onClick={() => setSelectedResult(result)}
                          className={cn(
                            "w-full text-left px-5 py-3 flex flex-col gap-0.5 border-l-2 border-transparent hover:bg-muted/40 transition",
                            isSelected && "bg-muted/30 border-primary",
                          )}
                        >
                          <div className="flex items-center justify-between gap-3">
                            <span className="text-sm font-medium line-clamp-1">{result.title}</span>
                            <Badge variant="outline" className="capitalize text-[10px]">
                              {result.type}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground line-clamp-1">{result.description}</p>
                          {result.amount !== undefined && (
                            <span
                              className={cn(
                                "text-sm font-semibold",
                                result.amount < 0 ? "text-red-500" : "text-green-500",
                              )}
                            >
                              {result.amount < 0 ? "-" : "+"}${Math.abs(result.amount).toLocaleString(undefined, { maximumFractionDigits: 2 })}
                            </span>
                          )}
                        </button>
                      )
                    })
                  ) : (
                    <div className="px-5 pb-5 space-y-2">
                      {initialSuggestions.map((suggestion) => (
                        <button
                          key={suggestion}
                          onClick={() => setQuery(suggestion)}
                          className="w-full rounded-xl border border-border/60 px-4 py-2 text-left text-sm text-muted-foreground hover:border-primary hover:text-primary transition-colors"
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="p-6 max-h-[60vh] overflow-y-auto">
                  {selectedResult ? (
                    <div className="flex h-full flex-col gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-xs uppercase text-muted-foreground tracking-wide">
                          <Badge variant="secondary" className="capitalize">
                            {selectedResult.type}
                          </Badge>
                          {selectedResult.date && (
                            <span className="inline-flex items-center gap-1 text-[11px]">
                              <CalendarClock className="h-3 w-3" />
                              {new Date(selectedResult.date).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                        <h3 className="text-xl font-semibold text-foreground">{selectedResult.title}</h3>
                        <p className="text-sm text-muted-foreground">{selectedResult.description}</p>
                      </div>

                      {selectedResult.amount !== undefined && (
                        <div className="rounded-2xl border border-border/60 bg-background/70 px-4 py-3">
                          <span className="text-xs uppercase tracking-wide text-muted-foreground">Amount</span>
                          <p
                            className={cn(
                              "text-3xl font-semibold",
                              selectedResult.amount < 0 ? "text-red-500" : "text-green-500",
                            )}
                          >
                            {selectedResult.amount < 0 ? "-" : "+"}${Math.abs(selectedResult.amount).toLocaleString()}
                          </p>
                        </div>
                      )}

                      <div className="mt-auto flex items-center justify-between gap-3">
                        <div className="text-xs text-muted-foreground">
                          Press <kbd className="rounded border px-1.5 py-0.5 text-[10px]">Enter</kbd> to open
                        </div>
                        <Button
                          onClick={() => handleResultClick(selectedResult.url)}
                          className="rounded-full px-4"
                        >
                          View Details
                          <CornerUpRight className="ml-2 h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center text-center text-sm text-muted-foreground">
                      <Search className="mb-3 h-8 w-8 text-muted-foreground/70" />
                      Start typing to explore transactions, accounts, budgets, and goals.
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 border-t border-border/60 px-5 py-4 text-xs text-muted-foreground">
                <span className="font-medium text-foreground">Quick Links</span>
                <Link href="/transactions" className="inline-flex items-center gap-1 hover:text-primary">
                  Transactions <ExternalLink className="h-3 w-3" />
                </Link>
                <Link href="/accounts" className="inline-flex items-center gap-1 hover:text-primary">
                  Accounts <ExternalLink className="h-3 w-3" />
                </Link>
                <Link href="/budget" className="inline-flex items-center gap-1 hover:text-primary">
                  Budget <ExternalLink className="h-3 w-3" />
                </Link>
                <Link href="/goals" className="inline-flex items-center gap-1 hover:text-primary">
                  Goals <ExternalLink className="h-3 w-3" />
                </Link>
              </div>
            </div>
          </div>
        </>
      )}
    </header>
  )
}

