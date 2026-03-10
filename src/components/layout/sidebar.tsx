"use client"

import type React from "react"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet"
import { useSidebarContext } from "@/hooks/use-sidebar-context"
import { useIsMobile } from "@/hooks/use-mobile"
import { useAuth } from "@/hooks/use-auth"
import { Icon } from "@/components/Icon"
import ViewSidebarIcon from "@mui/icons-material/ViewSidebar"
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft"
import ChevronRightIcon from "@mui/icons-material/ChevronRight"
import { TinCanLogo } from "@/components/tin-can-logo"
import { SubscriptionRenewalCard } from "@/components/subscription-renewal-card"

interface SidebarProps {
  className?: string
}

export default function Sidebar({ className }: SidebarProps) {
  const pathname = usePathname()
  const isMobile = useIsMobile()
  const { isCollapsed, toggleCollapsed } = useSidebarContext()
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const [sectionOpen, setSectionOpen] = useState({
    overview: true,
    family: true,
    analysis: true,
    corporate: true,
    settings: true,
    app: true,
  })

  // Close the mobile sidebar when navigating
  useEffect(() => {
    setOpen(false)
  }, [pathname])

  const toggleSection = (key: keyof typeof sectionOpen) => {
    setSectionOpen((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  const sidebarHeader = (
    <div
      className={cn(
        "flex items-center px-3",
        isCollapsed ? "justify-center py-2" : "justify-between py-2.5",
      )}
      aria-label="Sidebar header"
    >
      {isCollapsed ? (
        <button
          onClick={toggleCollapsed}
          className="group relative flex h-10 w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none"
          aria-label="Expand sidebar"
        >
          <span className="transition-opacity duration-200 group-hover:opacity-0">
            <TinCanLogo className="h-7 w-7 text-primary" aria-hidden="true" />
          </span>
          <ChevronRightIcon
            sx={{ fontSize: 20 }}
            className="absolute opacity-0 transition-opacity duration-200 group-hover:opacity-100"
          />
        </button>
      ) : (
        <>
          <Link href="/" className="flex items-end gap-2 text-primary" aria-label="TinTin Home">
            <TinCanLogo className="h-7 w-7 text-primary" aria-hidden="true" />
            <span className="text-primary text-lg md:text-xl font-bold tracking-wide leading-tight">
              TinTin
            </span>
          </Link>
          <button
            onClick={toggleCollapsed}
            className="rounded-full p-1 text-muted-foreground transition-transform duration-300 hover:text-foreground focus-visible:outline-none"
            aria-label="Collapse sidebar"
          >
            <ChevronLeftIcon sx={{ fontSize: 18 }} />
          </button>
        </>
      )}
    </div>
  )

  const navList = (
    <div className="flex-1 overflow-y-auto">
      <div
        className={cn("space-y-3 px-2 pt-2", isCollapsed ? "text-xs" : "text-sm")}
        aria-label="Primary navigation"
      >
        <div className="space-y-1">
          {isCollapsed ? (
            <p className="sr-only">Overview</p>
          ) : (
            <button
              type="button"
              onClick={() => toggleSection("overview")}
              className="flex w-full items-center justify-between rounded-md px-1 py-1 text-left text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none"
              aria-expanded={isCollapsed || sectionOpen.overview}
            >
              <span>OVERVIEW</span>
              <ChevronRightIcon
                sx={{ fontSize: 16 }}
                className={cn(
                  "transition-transform duration-200",
                  sectionOpen.overview ? "rotate-90 text-foreground" : "text-muted-foreground",
                )}
              />
            </button>
          )}
          {(isCollapsed || sectionOpen.overview) && (
            <div className="space-y-1">
               <NavItem
                 href="/dashboard"
                 icon={<Icon name="Dashboard" size={16} />}
                 label="Dashboard"
                 isCollapsed={isCollapsed}
                 match="exact"
               />
               <NavItem href="/ai" icon={<Icon name="SmartToy" size={16} />} label="AI Assistant" isCollapsed={isCollapsed} />
               <NavItem href="/transactions" icon={<Icon name="ReceiptLong" size={16} />} label="Transactions" isCollapsed={isCollapsed} />
               <NavItem href="/credit" icon={<Icon name="CreditScore" size={16} />} label="Credit" isCollapsed={isCollapsed} />
               <NavItem href="/accounts" icon={<Icon name="Wallet" size={16} />} label="Accounts" isCollapsed={isCollapsed} match="exact" />
               <NavItem href="/budget" icon={<Icon name="PieChart" size={16} />} label="Budget" isCollapsed={isCollapsed} />
              <NavItem href="/recurring" icon={<Icon name="Autorenew" size={16} />} label="Recurring" isCollapsed={isCollapsed} />
              <NavItem href="/alerts" icon={<Icon name="Notifications" size={16} />} label="Alerts" isCollapsed={isCollapsed} />
              <NavItem href="/tags" icon={<Icon name="LocalOffer" size={16} />} label="Tags" isCollapsed={isCollapsed} />
              <NavItem href="/occupations" icon={<Icon name="Business" size={16} />} label="Occupations" isCollapsed={isCollapsed} />
            </div>
          )}
        </div>

        <div className="space-y-1">
          {isCollapsed ? (
            <p className="sr-only">Family</p>
          ) : (
            <button
              type="button"
              onClick={() => toggleSection("family")}
              className="flex w-full items-center justify-between rounded-md px-1 py-1 text-left text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none"
              aria-expanded={isCollapsed || sectionOpen.family}
            >
              <span>FAMILY</span>
              <ChevronRightIcon
                sx={{ fontSize: 16 }}
                className={cn(
                  "transition-transform duration-200",
                  sectionOpen.family ? "rotate-90 text-foreground" : "text-muted-foreground",
                )}
              />
            </button>
          )}
          {(isCollapsed || sectionOpen.family) && (
            <div className="space-y-1">
              <NavItem href="/family" icon={<Icon name="Groups" size={16} />} label="Members" isCollapsed={isCollapsed} match="exact" />
              <NavItem href="/family/budget" icon={<Icon name="PieChart" size={16} />} label="Budget" isCollapsed={isCollapsed} />
            </div>
          )}
        </div>

        <div className="space-y-1">
          {isCollapsed ? (
            <p className="sr-only">Analysis</p>
          ) : (
            <button
              type="button"
              onClick={() => toggleSection("analysis")}
              className="flex w-full items-center justify-between rounded-md px-1 py-1 text-left text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none"
              aria-expanded={isCollapsed || sectionOpen.analysis}
            >
              <span>ANALYSIS</span>
              <ChevronRightIcon
                sx={{ fontSize: 16 }}
                className={cn(
                  "transition-transform duration-200",
                  sectionOpen.analysis ? "rotate-90 text-foreground" : "text-muted-foreground",
                )}
              />
            </button>
          )}
          {(isCollapsed || sectionOpen.analysis) && (
            <div className="space-y-1">
              <NavItem href="/app/investments" icon={<Icon name="ShowChart" size={16} />} label="Investments" isCollapsed={isCollapsed} />
              <NavItem href="/cash-flow" icon={<Icon name="SwapVert" size={16} />} label="Cash Flow" isCollapsed={isCollapsed} />
              <NavItem href="/goals" icon={<Icon name="Target" size={16} />} label="Goals" isCollapsed={isCollapsed} />
              <NavItem href="/advice" icon={<Icon name="MenuBook" size={16} />} label="Advice" isCollapsed={isCollapsed} />
              <NavItem href="/reports" icon={<Icon name="Description" size={16} />} label="Reports" isCollapsed={isCollapsed} />
            </div>
          )}
        </div>

        <div className="space-y-1">
          {isCollapsed ? (
            <p className="sr-only">App</p>
          ) : (
            <button
              type="button"
              onClick={() => toggleSection("app")}
              className="flex w-full items-center justify-between rounded-md px-1 py-1 text-left text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none"
              aria-expanded={isCollapsed || (sectionOpen as any).app}
            >
              <span>APP</span>
              <ChevronRightIcon
                sx={{ fontSize: 16 }}
                className={cn(
                  "transition-transform duration-200",
                  (sectionOpen as any).app ? "rotate-90 text-foreground" : "text-muted-foreground",
                )}
              />
            </button>
          )}
          {(isCollapsed || (sectionOpen as any).app) && (
            <div className="space-y-1">
              <NavItem href="/app/desktop" icon={<Icon name="DesktopWindows" size={16} />} label="Desktop" isCollapsed={isCollapsed} />
              <NavItem href="/app/mobile" icon={<Icon name="Smartphone" size={16} />} label="Mobile" isCollapsed={isCollapsed} />
            </div>
          )}
        </div>

        {(user?.plan === "Corporate" || user?.plan === "TinTin") && (
          <div className="space-y-1">
            {isCollapsed ? (
              <p className="sr-only">Corporate</p>
            ) : (
              <button
                type="button"
                onClick={() => toggleSection("corporate")}
                className="flex w-full items-center justify-between rounded-md px-1 py-1 text-left text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none"
                aria-expanded={isCollapsed || sectionOpen.corporate}
              >
                <span>CORPORATE</span>
                <ChevronRightIcon
                  sx={{ fontSize: 16 }}
                  className={cn(
                    "transition-transform duration-200",
                    sectionOpen.corporate ? "rotate-90 text-foreground" : "text-muted-foreground",
                  )}
                />
              </button>
            )}
            {(isCollapsed || sectionOpen.corporate) && (
              <div className="space-y-1">
                <NavItem href="/corporate-accounts" icon={<Icon name="Business" size={16} />} label="Accounts" isCollapsed={isCollapsed} />
                <NavItem href="/ads" icon={<Icon name="Campaign" size={16} />} label="Ads" isCollapsed={isCollapsed} />
                <NavItem href="/customers" icon={<Icon name="People" size={16} />} label="Customers" isCollapsed={isCollapsed} />
                <NavItem href="/funding" icon={<Icon name="AttachMoney" size={16} />} label="Funding" isCollapsed={isCollapsed} />
                <NavItem href="/proposals" icon={<Icon name="Description" size={16} />} label="Proposals" isCollapsed={isCollapsed} />
                <NavItem href="/pitches" icon={<Icon name="Slideshow" size={16} />} label="Pitches" isCollapsed={isCollapsed} />
                <NavItem href="/pipelines" icon={<Icon name="Groups" size={16} />} label="Pipelines" isCollapsed={isCollapsed} />
                <NavItem href="/ipos" icon={<Icon name="Public" size={16} />} label="IPOs" isCollapsed={isCollapsed} />
              </div>
            )}
          </div>
        )}

        <div className="space-y-1">
          {isCollapsed ? (
            <p className="sr-only">Settings</p>
          ) : (
            <button
              type="button"
              onClick={() => toggleSection("settings")}
              className="flex w-full items-center justify-between rounded-md px-1 py-1 text-left text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none"
              aria-expanded={isCollapsed || sectionOpen.settings}
            >
              <span>SETTINGS</span>
              <ChevronRightIcon
                sx={{ fontSize: 16 }}
                className={cn(
                  "transition-transform duration-200",
                  sectionOpen.settings ? "rotate-90 text-foreground" : "text-muted-foreground",
                )}
              />
            </button>
          )}
          {(isCollapsed || sectionOpen.settings) && (
            <div className="space-y-1">
              <NavItem href="/profile" icon={<Icon name="Person" size={16} />} label="Profile" isCollapsed={isCollapsed} />
              <NavItem href="/settings" icon={<Icon name="Settings" size={16} />} label="Settings" isCollapsed={isCollapsed} />
              <NavItem href="/integrations" icon={<Icon name="CloudUpload" size={16} />} label="Integrations" isCollapsed={isCollapsed} />
              <NavItem href="/help" icon={<Icon name="HelpOutline" size={16} />} label="Help" isCollapsed={isCollapsed} />
            </div>
          )}
        </div>
      </div>
    </div>
  )

  const sidebarContent = (
    <div
      className={cn(
        "flex h-full flex-col bg-sidebar/90 text-sidebar-foreground backdrop-blur-xl pb-3",
        isCollapsed ? "w-16" : "w-[240px]",
        className,
      )}
    >
      {sidebarHeader}
      {navList}

      {/* Subscription Renewal Card */}
      <div className="bg-sidebar px-3 pb-3 pt-2">
        <SubscriptionRenewalCard isCollapsed={isCollapsed} />
      </div>
    </div>
  )

  // Mobile sidebar (Sheet)
  if (isMobile) {
    return (
      <>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="h-12 w-12 absolute left-4 top-3 z-50 md:h-10 md:w-10">
              <ViewSidebarIcon sx={{ fontSize: 24 }} />
              <span className="sr-only">Toggle navigation menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-72 sm:w-64 p-0 flex flex-col">
            <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
            <div className="flex-1 overflow-y-auto">{sidebarContent}</div>
            <div className="border-t border-border/40 bg-sidebar">
              <div className="px-3 pb-3 pt-2">
                <SubscriptionRenewalCard isCollapsed={false} />
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </>
    )
  }

  // Desktop sidebar
  return (
    <aside
      className={cn(
        "relative sticky top-0 max-h-screen bg-sidebar transition-all duration-normal ease-in-out group",
        isCollapsed ? "w-16" : "w-56",
      )}
    >
      {sidebarContent}
    </aside>
  )
}

interface NavItemProps {
  href: string
  icon: React.ReactNode
  label: string
  isCollapsed: boolean
  match?: "exact" | "prefix"
}

function NavItem({ href, icon, label, isCollapsed, match = "prefix" }: NavItemProps) {
  const pathname = usePathname()

  const normalize = (value: string) => value.replace(/\/$/, "")
  const target = normalize(href)
  const current = normalize(pathname)

  const isActive =
    match === "exact"
      ? current === target
      : current === target || current.startsWith(`${target}/`)

  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-all duration-fast min-h-[44px]",
        isActive
          ? "bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm"
          : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-foreground",
        isCollapsed
          ? "justify-center px-0 w-10 h-10 mx-auto hover:bg-muted/80 p-0.5"
          : "",
      )}
    >
      {icon}
      {!isCollapsed && <span>{label}</span>}
    </Link>
  )
}

