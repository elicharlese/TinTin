"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { AlertsDropdown } from "@/components/alerts-dropdown"
import { ThemeSelector } from "@/components/theme-selector"
import { UserMenu } from "@/components/user-menu"
import { WalletButton } from "@/components/wallet-button"
import { cn } from "@/lib/utils"
import { useIsMobile } from "@/hooks/use-mobile"
import { useSearchStore } from "@/hooks/use-search-store"
import type { SearchResult, SearchResultType } from "@/hooks/use-search-store"
import { CalendarClock, CornerUpRight, ExternalLink, Search, X } from "lucide-react"
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { useAuth } from "@/hooks/use-auth"

export function Header() {
  const pathname = usePathname()
  const router = useRouter()
  const isMobile = useIsMobile()
  const { user, walletAuthHeaders, ensureWalletAuth } = useAuth()
  const [isMounted, setIsMounted] = useState(false)
  const [isSearching, setIsSearching] = useState(false)
  const [selectedResult, setSelectedResult] = useState<SearchResult | null>(null)
  const {
    query,
    results,
    isSearching: isSearchingResults,
    setQuery,
    clearSearch,
    search,
    setUserContext,
  } = useSearchStore()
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
  const [activeFilters, setActiveFilters] = useState<Set<SearchResultType>>(new Set())
  const [recentSearches, setRecentSearches] = useState<string[]>([])
  const [customSearch, setCustomSearch] = useState({ type: "any", min: "", max: "", from: "", to: "" })

  const addRecentSearch = useCallback((term: string) => {
    if (!term.trim()) return
    setRecentSearches((prev) => {
      const next = [term.trim(), ...prev.filter((entry) => entry.trim() !== term.trim())]
      return next.slice(0, 6)
    })
  }, [])

  const handleCloseSearch = useCallback(() => {
    setIsSearching(false)
    clearSearch()
  }, [clearSearch])

  const runImmediateSearch = useCallback(async () => {
    const normalized = query.trim()
    if (normalized.length < 2) return
    addRecentSearch(normalized)
    await search(normalized, walletAuthHeaders ?? undefined)
  }, [addRecentSearch, query, search, walletAuthHeaders])

  useEffect(() => {
    setIsMounted(true)
  }, [])

  useEffect(() => {
    if (!isSearching) return
    if (walletAuthHeaders) return
    void ensureWalletAuth().catch((error) => {
      console.warn("Wallet auth not available for search", error)
    })
  }, [ensureWalletAuth, isSearching, walletAuthHeaders])

  useEffect(() => {
    if (typeof window === "undefined") return
    const stored = window.localStorage.getItem("tintin_recent_searches")
    if (stored) {
      try {
        const parsed = JSON.parse(stored) as string[]
        setRecentSearches(parsed)
      } catch {
        setRecentSearches([])
      }
    }
  }, [])

  useEffect(() => {
    if (typeof window === "undefined") return
    window.localStorage.setItem("tintin_recent_searches", JSON.stringify(recentSearches))
  }, [recentSearches])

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
    if (!isSearching) return
    const normalized = query.trim()
    if (normalized.length < 2) {
      clearSearch()
      return
    }

    const timeoutId = window.setTimeout(() => {
      void search(normalized, walletAuthHeaders ?? undefined)
    }, 150)

    return () => {
      window.clearTimeout(timeoutId)
    }
  }, [clearSearch, isSearching, query, search, walletAuthHeaders])

  useEffect(() => {
    setUserContext({ walletAddress: user?.walletAddress ?? null })
  }, [setUserContext, user?.walletAddress])

  const filteredResults = useMemo(() => {
    if (activeFilters.size === 0) return results
    return results.filter((result) => activeFilters.has(result.type))
  }, [results, activeFilters])

  useEffect(() => {
    if (filteredResults.length > 0) {
      setSelectedResult(filteredResults[0])
    } else {
      setSelectedResult(null)
    }
  }, [filteredResults])

  useLayoutEffect(() => {
    if (!isSearching) return

    const clamp = (value: number, min: number, max: number) => {
      return Math.min(Math.max(value, min), max)
    }

    const updatePosition = () => {
      const anchorRect = searchAnchorRef.current?.getBoundingClientRect()
      const viewportWidth = window.innerWidth
      const gutter = 16
      const maxWidth = Math.min(960, viewportWidth - gutter * 2)
      const verticalShift = -45

      if (!anchorRect) {
        const width = maxWidth
        const left = (viewportWidth - width) / 2
        const top = Math.max(8, Math.max(24, window.innerHeight * 0.06) + verticalShift)
        setPanelPosition({ top, left, width })
        return
      }

      const width = maxWidth
      const idealLeft = anchorRect.left + anchorRect.width / 2 - width / 2
      const left = clamp(idealLeft, gutter, viewportWidth - width - gutter)
      const top = Math.max(8, Math.round(anchorRect.bottom + 12 + verticalShift))
      setPanelPosition({ top, left, width })
    }

    updatePosition()
    window.addEventListener("resize", updatePosition)
    return () => {
      window.removeEventListener("resize", updatePosition)
    }
  }, [isSearching])

  // Don't show header on landing page
  if (pathname === "/") return null

  const handleResultClick = (url: string) => {
    router.push(url)
    if (query) addRecentSearch(query)
    handleCloseSearch()
  }

  const toggleFilter = (filter: SearchResultType | "all") => {
    if (filter === "all") {
      setActiveFilters(new Set())
      return
    }

    setActiveFilters((prev) => {
      const next = new Set(prev)
      if (next.has(filter)) {
        next.delete(filter)
      } else {
        next.add(filter)
      }
      return next
    })
  }

  const handleCustomSearch = () => {
    const parts: string[] = []
    if (customSearch.type !== "any") parts.push(customSearch.type)
    if (customSearch.min) parts.push(`min ${customSearch.min}`)
    if (customSearch.max) parts.push(`max ${customSearch.max}`)
    if (customSearch.from || customSearch.to) {
      parts.push(`range ${customSearch.from || "*"}-${customSearch.to || "*"}`)
    }

    const customQuery = parts.join(" • ")
    if (!customQuery) return
    setQuery(customQuery)
    addRecentSearch(customQuery)
    if (customSearch.type !== "any") {
      setActiveFilters(new Set([customSearch.type as SearchResultType]))
    }
  }

  const filterOptions: { label: string; value: SearchResultType | "all" }[] = [
    { label: "All", value: "all" },
    { label: "Transactions", value: "transaction" },
    { label: "Accounts", value: "account" },
    { label: "Categories", value: "category" },
    { label: "Tags", value: "tag" },
    { label: "Budgets", value: "budget" },
    { label: "Goals", value: "goal" },
  ]

  if (!isMounted) {
    return null
  }

  return (
    <header
      className={cn(
        "sticky top-0 z-30 flex h-12 w-full items-center justify-between bg-sidebar text-sidebar-foreground px-3 pt-[3px] md:px-5 transition-colors",
        !isSearching && "backdrop-blur-xl",
      )}
    >
      <div className="flex items-center gap-2 md:gap-4">{/* Empty space where logo used to be */}</div>

      <div className="flex-1 mx-2 max-w-xl relative" ref={searchAnchorRef}>
        {isSearching ? (
          <div className="relative">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"
              stroke="none"
              fill="currentColor"
            />
            <Input
              ref={searchInputRef}
              type="text"
              placeholder="Search transactions, accounts, goals..."
              className="h-8 w-full rounded-full border border-primary/60 bg-sidebar/80 pl-10 pr-10 text-sm text-foreground focus-visible:ring-0 focus-visible:border-primary"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault()
                  void runImmediateSearch()
                }
              }}
              autoFocus
            />
            {query ? (
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 h-7 w-7 rounded-full"
                onClick={() => {
                  clearSearch()
                  searchInputRef.current?.focus()
                }}
              >
                <X className="h-4 w-4" />
                <span className="sr-only">Clear search</span>
              </Button>
            ) : (
              <kbd className="pointer-events-none absolute right-2.5 top-1/2 hidden h-4 -translate-y-1/2 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[11px] sm:flex">
                <span className="text-xs">⌘</span>K
              </kbd>
            )}
          </div>
        ) : (
          <Button
            variant="outline"
            size="sm"
            className="h-8 w-full rounded-full justify-start text-muted-foreground text-sm transition-all"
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
        )}
      </div>

      <div className="flex items-center gap-1 md:gap-2.5">
        <WalletButton walletHint={user?.walletAddress} />
        <AlertsDropdown />
        <div className="-ml-1 flex">
          <ThemeSelector />
        </div>
        <UserMenu />
      </div>

      {isSearching && (
        <>
          <div className="fixed inset-0 z-[9997] bg-black/45" onClick={handleCloseSearch} />
          <div
            className="fixed z-[9998] transition-all duration-200 ease-out"
            style={
              panelPosition.width
                ? {
                    top: panelPosition.top,
                    left: panelPosition.left,
                    width: panelPosition.width,
                  }
                : {
                    top: 16,
                    left: "50%",
                    width: "min(90vw, 960px)",
                    transform: "translateX(-50%)",
                  }
            }
          >
            <div className="rounded-[32px] border border-border/60 bg-sidebar/95 shadow-2xl ring-1 ring-black/5 overflow-hidden max-h-[calc(100vh-96px)]">
              <div className="sticky top-0 z-20 flex flex-col gap-3 border-b border-border/50 bg-sidebar/95 px-5 py-4 backdrop-blur">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs" role="tablist" aria-label="Search filters">
                    {filterOptions.map((option) => {
                      const isActive =
                        option.value === "all"
                          ? activeFilters.size === 0
                          : activeFilters.has(option.value as SearchResultType)

                      return (
                        <button
                          key={option.value}
                          onClick={() => toggleFilter(option.value)}
                          className={cn(
                            "rounded-full border px-3 py-1 font-medium transition-colors",
                            isActive
                              ? "border-primary/80 bg-primary/10 text-primary"
                              : "border-border/60 bg-background/40 text-muted-foreground hover:text-foreground",
                          )}
                          role="tab"
                          aria-selected={isActive}
                          aria-pressed={isActive}
                        >
                          {option.label}
                        </button>
                      )
                    })}
                  </div>
                  {!walletAuthHeaders ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={async () => {
                        await ensureWalletAuth()
                        searchInputRef.current?.focus()
                      }}
                    >
                      Authorize
                    </Button>
                  ) : (
                    <Button variant="ghost" size="sm" onClick={handleCloseSearch} className="text-muted-foreground">
                      Close
                    </Button>
                  )}
                </div>

                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    ref={searchInputRef}
                    type="text"
                    placeholder="Search transactions, accounts, goals..."
                    className="h-9 w-full rounded-full border border-primary/60 bg-sidebar/80 pl-10 pr-10 text-sm text-foreground focus-visible:ring-0 focus-visible:border-primary"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault()
                        void runImmediateSearch()
                      }
                    }}
                    autoFocus
                  />
                  {query ? (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 h-7 w-7 rounded-full"
                      onClick={() => {
                        clearSearch()
                        searchInputRef.current?.focus()
                      }}
                    >
                      <X className="h-4 w-4" />
                      <span className="sr-only">Clear search</span>
                    </Button>
                  ) : (
                    <kbd className="pointer-events-none absolute right-2.5 top-1/2 hidden h-4 -translate-y-1/2 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[11px] sm:flex">
                      <span className="text-xs">⌘</span>K
                    </kbd>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] divide-y lg:divide-y-0 lg:divide-x divide-border/60">
                <div className="max-h-[60vh] overflow-y-auto">
                  <div className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    {filteredResults.length ? "Results" : "Suggestions"}
                  </div>
                  {isSearchingResults && (
                    <div className="px-5 pb-3 text-sm text-muted-foreground">Searching…</div>
                  )}
                  {filteredResults.length > 0 ? (
                    <div className="flex flex-col">
                      {filteredResults.map((result) => {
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
                                {result.amount < 0 ? "-" : "+"}${Math.abs(result.amount).toLocaleString(undefined, {
                                  maximumFractionDigits: 2,
                                })}
                              </span>
                            )}
                          </button>
                        )
                      })}
                    </div>
                  ) : (
                    <div className="px-5 pb-6 space-y-3">
                      <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Try these</div>
                      <div className="space-y-2">
                        {initialSuggestions.map((suggestion) => (
                          <button
                            key={suggestion}
                            onClick={() => {
                              setQuery(suggestion)
                              addRecentSearch(suggestion)
                            }}
                            className="w-full rounded-xl border border-border/60 px-4 py-2 text-left text-sm text-muted-foreground hover:border-primary hover:text-primary transition-colors"
                          >
                            {suggestion}
                          </button>
                        ))}
                      </div>
                      {recentSearches.length > 0 && (
                        <div>
                          <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Recent</div>
                          <div className="space-y-2">
                            {recentSearches.map((item) => (
                              <button
                                key={item}
                                onClick={() => {
                                  setQuery(item)
                                  addRecentSearch(item)
                                }}
                                className="w-full rounded-xl border border-border/60 px-4 py-2 text-left text-sm text-muted-foreground hover:border-primary hover:text-primary transition-colors"
                              >
                                {item}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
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
                      <div className="rounded-2xl border border-border/60 bg-background/70 p-4 space-y-3">
                        <div className="text-xs uppercase tracking-wide text-muted-foreground">Custom search</div>
                        <div className="flex flex-col gap-3 text-sm">
                          <Select
                            value={customSearch.type}
                            onValueChange={(value) => setCustomSearch((prev) => ({ ...prev, type: value }))}
                          >
                            <SelectTrigger className="rounded-xl border-border/60">
                              <SelectValue placeholder="Result type" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="any">Any type</SelectItem>
                              <SelectItem value="transaction">Transactions</SelectItem>
                              <SelectItem value="account">Accounts</SelectItem>
                              <SelectItem value="category">Categories</SelectItem>
                              <SelectItem value="tag">Tags</SelectItem>
                              <SelectItem value="budget">Budgets</SelectItem>
                              <SelectItem value="goal">Goals</SelectItem>
                            </SelectContent>
                          </Select>
                          <div className="grid grid-cols-2 gap-3">
                            <Input
                              type="number"
                              placeholder="Min amount"
                              value={customSearch.min}
                              onChange={(e) => setCustomSearch((prev) => ({ ...prev, min: e.target.value }))}
                              className="rounded-xl border-border/60"
                            />
                            <Input
                              type="number"
                              placeholder="Max amount"
                              value={customSearch.max}
                              onChange={(e) => setCustomSearch((prev) => ({ ...prev, max: e.target.value }))}
                              className="rounded-xl border-border/60"
                            />
                            <Input
                              type="date"
                              value={customSearch.from}
                              onChange={(e) => setCustomSearch((prev) => ({ ...prev, from: e.target.value }))}
                              className="rounded-xl border-border/60"
                            />
                            <Input
                              type="date"
                              value={customSearch.to}
                              onChange={(e) => setCustomSearch((prev) => ({ ...prev, to: e.target.value }))}
                              className="rounded-xl border-border/60"
                            />
                          </div>
                          <Button onClick={handleCustomSearch} className="rounded-full">
                            Run custom search
                          </Button>
                        </div>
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

