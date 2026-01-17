"use client"

import type React from "react"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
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

  // Close the mobile sidebar when navigating
  useEffect(() => {
    setOpen(false)
  }, [pathname])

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
      <div className={cn("space-y-3 px-2 pt-2", isCollapsed ? "text-xs" : "text-sm")}
        aria-label="Primary navigation"
      >
        <p className={cn("text-xs font-semibold", isCollapsed ? "sr-only" : "")}>OVERVIEW</p>
        <NavItem href="/dashboard" icon={<Icon name="Dashboard" size={16} />} label="Dashboard" isCollapsed={isCollapsed} match="exact" />
        <NavItem href="/transactions" icon={<Icon name="ReceiptLong" size={16} />} label="Transactions" isCollapsed={isCollapsed} />
        <NavItem href="/credit" icon={<Icon name="CreditScore" size={16} />} label="Credit" isCollapsed={isCollapsed} />
        <NavItem href="/accounts" icon={<Icon name="Wallet" size={16} />} label="Accounts" isCollapsed={isCollapsed} match="exact" />
        <NavItem href="/budget" icon={<Icon name="PieChart" size={16} />} label="Budget" isCollapsed={isCollapsed} />
        <NavItem href="/recurring" icon={<Icon name="Autorenew" size={16} />} label="Recurring" isCollapsed={isCollapsed} />
        <NavItem href="/categories" icon={<Icon name="Label" size={16} />} label="Categories" isCollapsed={isCollapsed} />
        <NavItem href="/alerts" icon={<Icon name="Notifications" size={16} />} label="Alerts" isCollapsed={isCollapsed} />
        <NavItem href="/occupations" icon={<Icon name="Business" size={16} />} label="Occupations" isCollapsed={isCollapsed} />

        <p className={cn("mb-1 mt-4 text-xs font-semibold", isCollapsed ? "sr-only" : "")}>FAMILY</p>
        <NavItem href="/family" icon={<Icon name="Groups" size={16} />} label="Members" isCollapsed={isCollapsed} match="exact" />
        <NavItem href="/family/budget" icon={<Icon name="PieChart" size={16} />} label="Budget" isCollapsed={isCollapsed} />
        <NavItem href="/properties" icon={<Icon name="HomeWork" size={16} />} label="Properties" isCollapsed={isCollapsed} />
        <p className={cn("mb-1 mt-4 text-xs font-semibold", isCollapsed ? "sr-only" : "")}>ANALYSIS</p>
        <NavItem href="/app/investments" icon={<Icon name="ShowChart" size={16} />} label="Investments" isCollapsed={isCollapsed} />
        <NavItem href="/cash-flow" icon={<Icon name="SwapVert" size={16} />} label="Cash Flow" isCollapsed={isCollapsed} />
        <NavItem href="/goals" icon={<Icon name="Target" size={16} />} label="Goals" isCollapsed={isCollapsed} />
        <NavItem href="/advice" icon={<Icon name="MenuBook" size={16} />} label="Advice" isCollapsed={isCollapsed} />
        <NavItem href="/reports" icon={<Icon name="Description" size={16} />} label="Reports" isCollapsed={isCollapsed} />
        {(user?.plan === "Corporate" || user?.plan === "TinTin") && (
          <>
            <p className={cn("mb-1 mt-4 text-xs font-semibold", isCollapsed ? "sr-only" : "")}>CORPORATE</p>
            <NavItem href="/corporate-accounts" icon={<Icon name="Business" size={16} />} label="Accounts" isCollapsed={isCollapsed} />
            <NavItem href="/ads" icon={<Icon name="Campaign" size={16} />} label="Ads" isCollapsed={isCollapsed} />
            <NavItem href="/customers" icon={<Icon name="People" size={16} />} label="Customers" isCollapsed={isCollapsed} />
            <NavItem href="/properties" icon={<Icon name="HomeWork" size={16} />} label="Properties" isCollapsed={isCollapsed} />
            <NavItem href="/funding" icon={<Icon name="AttachMoney" size={16} />} label="Funding" isCollapsed={isCollapsed} />
            <NavItem href="/proposals" icon={<Icon name="Description" size={16} />} label="Proposals" isCollapsed={isCollapsed} />
            <NavItem href="/pitches" icon={<Icon name="Slideshow" size={16} />} label="Pitches" isCollapsed={isCollapsed} />
            <NavItem href="/pipelines" icon={<Icon name="Groups" size={16} />} label="Pipelines" isCollapsed={isCollapsed} />
            <NavItem href="/ipos" icon={<Icon name="Public" size={16} />} label="IPOs" isCollapsed={isCollapsed} />
          </>
        )}
        <p className={cn("mb-1 mt-4 text-xs font-semibold", isCollapsed ? "sr-only" : "")}>SETTINGS</p>
        <NavItem href="/profile" icon={<Icon name="Person" size={16} />} label="Profile" isCollapsed={isCollapsed} />
        <NavItem href="/settings" icon={<Icon name="Settings" size={16} />} label="Settings" isCollapsed={isCollapsed} />
        <NavItem href="/integrations" icon={<Icon name="CloudUpload" size={16} />} label="Integrations" isCollapsed={isCollapsed} />
        <NavItem href="/help" icon={<Icon name="HelpOutline" size={16} />} label="Help" isCollapsed={isCollapsed} />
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
            <Button variant="ghost" size="icon" className="h-10 w-10 absolute left-4 top-3 z-50">
              <ViewSidebarIcon sx={{ fontSize: 24 }} />
              <span className="sr-only">Toggle navigation menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-64 p-0 flex flex-col">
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
        "relative h-full bg-sidebar transition-all duration-normal ease-in-out group",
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
        "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-fast",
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

