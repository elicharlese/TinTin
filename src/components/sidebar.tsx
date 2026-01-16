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

  const sidebarContent = (
    <div className={cn("relative flex h-full flex-col gap-2 overflow-visible", className)}>
      <div
        className={cn(
          "flex h-14 items-center px-4 justify-between relative group",
          isCollapsed && "justify-center px-0",
        )}
      >
        {/* Logo container with hover effect when collapsed */}
        <div
          className={cn(
            "flex items-center gap-2 font-semibold relative transition-all",
            isCollapsed ? "justify-center w-full pl-0" : "ml-2",
          )}
        >
          {/* Logo that hides on hover when collapsed */}
          <div className={cn("transition-opacity", isCollapsed ? "group-hover:opacity-0" : "")}>
            <TinCanLogo className={cn("h-5 w-5 md:h-6 md:w-6 text-primary", isCollapsed ? "" : "ml-0")} />
          </div>

          {/* Toggle button that shows on hover when collapsed - positioned over logo */}
          {isCollapsed && (
            <button
              onClick={toggleCollapsed}
              className={cn(
                "absolute inset-0 flex items-center justify-center rounded-md p-[3px] text-muted-foreground hover:text-foreground transition-all opacity-0 group-hover:opacity-100 group/icon",
              )}
              aria-label="Toggle sidebar"
            >
              <ChevronRightIcon
                sx={{ fontSize: 16 }}
                className="transition-transform duration-300 group-hover/icon:translate-x-1 group-hover/icon:scale-110 motion-reduce:transform-none motion-reduce:transition-none"
              />
            </button>
          )}

          {!isCollapsed && (
            <span className="text-primary text-xl md:text-2xl font-semibold tracking-wide leading-none">TinTin</span>
          )}
        </div>

        {/* Toggle button - visible on far right when open */}
        {!isCollapsed && (
          <button
            onClick={toggleCollapsed}
            className="flex items-center justify-center rounded-md p-[3px] text-muted-foreground hover:text-foreground transition-all group/icon"
            aria-label="Toggle sidebar"
          >
            <ChevronLeftIcon
              sx={{ fontSize: 16 }}
              className="transition-transform duration-300 group-hover/icon:-translate-x-1 group-hover/icon:scale-110 motion-reduce:transform-none motion-reduce:transition-none"
            />
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-3 hide-scrollbar group">
        <div className={cn("flex flex-col gap-2 py-2", isCollapsed ? "items-center" : "pr-[5px]")}>
          <p
            className={cn(
              "mb-2 text-xs font-semibold text-foreground",
              isCollapsed ? "sr-only" : "",
            )}
          >
            OVERVIEW
          </p>
          <NavItem
            href="/app"
            icon={<Icon name="Dashboard" size={16} />}
            label="Dashboard"
            isCollapsed={isCollapsed}
          />
          <NavItem
            href="/transactions"
            icon={<Icon name="CreditCard" size={16} />}
            label="Transactions"
            isCollapsed={isCollapsed}
          />
          <NavItem href="/credit" icon={<Icon name="CreditCard" size={16} />} label="Credit" isCollapsed={isCollapsed} />
          <NavItem
            href="/accounts"
            icon={<Icon name="AccountBalanceWallet" size={16} />}
            label="Accounts"
            isCollapsed={isCollapsed}
          />
          <NavItem href="/budget" icon={<Icon name="PieChart" size={16} />} label="Budget" isCollapsed={isCollapsed} />
          <NavItem
            href="/recurring"
            icon={<Icon name="Calendar" size={16} />}
            label="Recurring"
            isCollapsed={isCollapsed}
          />
          <NavItem
            href="/categories"
            icon={<Icon name="LocalOffer" size={16} />}
            label="Categories"
            isCollapsed={isCollapsed}
          />
          <NavItem
            href="/alerts"
            icon={<Icon name="Notifications" size={16} />}
            label="Alerts"
            isCollapsed={isCollapsed}
          />

          <p className={cn("mb-1 mt-4 text-xs font-semibold", isCollapsed ? "sr-only" : "")}>FAMILY</p>
          <NavItem
            href="/family"
            icon={<Icon name="Groups" size={16} />}
            label="Members"
            isCollapsed={isCollapsed}
            match="exact"
          />
          <NavItem
            href="/family/budget"
            icon={<Icon name="PieChart" size={16} />}
            label="Budget"
            isCollapsed={isCollapsed}
          />

          <p className={cn("mb-1 mt-4 text-xs font-semibold", isCollapsed ? "sr-only" : "")}>ANALYSIS</p>
          <NavItem
            href="/investments"
            icon={<Icon name="ShowChart" size={16} />}
            label="Investments"
            isCollapsed={isCollapsed}
          />
          <NavItem
            href="/cash-flow"
            icon={<Icon name="SwapVert" size={16} />}
            label="Cash Flow"
            isCollapsed={isCollapsed}
          />
          <NavItem href="/goals" icon={<Icon name="Target" size={16} />} label="Goals" isCollapsed={isCollapsed} />
          <NavItem href="/advice" icon={<Icon name="MenuBook" size={16} />} label="Advice" isCollapsed={isCollapsed} />
          <NavItem href="/reports" icon={<Icon name="Description" size={16} />} label="Reports" isCollapsed={isCollapsed} />
          {(user?.plan === "Corporate" || user?.plan === "TinTin") && (
            <>
              <p className={cn("mb-1 mt-4 text-xs font-semibold", isCollapsed ? "sr-only" : "")}>CORPORATE</p>
              <NavItem
                href="/funding"
                icon={<Icon name="AttachMoney" size={16} />}
                label="Funding"
                isCollapsed={isCollapsed}
              />
              <NavItem
                href="/proposals"
                icon={<Icon name="Description" size={16} />}
                label="Proposals"
                isCollapsed={isCollapsed}
              />
              <NavItem
                href="/pitches"
                icon={<Icon name="Slideshow" size={16} />}
                label="Pitches"
                isCollapsed={isCollapsed}
              />
              <NavItem
                href="/pipelines"
                icon={<Icon name="Groups" size={16} />}
                label="Pipelines"
                isCollapsed={isCollapsed}
              />
              <NavItem
                href="/ipos"
                icon={<Icon name="Public" size={16} />}
                label="IPOs"
                isCollapsed={isCollapsed}
              />
            </>
          )}

          <p className={cn("mb-1 mt-4 text-xs font-semibold", isCollapsed ? "sr-only" : "")}>SETTINGS</p>
          <NavItem href="/profile" icon={<Icon name="Person" size={16} />} label="Profile" isCollapsed={isCollapsed} />
          <NavItem href="/settings" icon={<Icon name="Settings" size={16} />} label="Settings" isCollapsed={isCollapsed} />
          <NavItem
            href="/integrations"
            icon={<Icon name="CloudUpload" size={16} />}
            label="Integrations"
            isCollapsed={isCollapsed}
          />
          <NavItem href="/help" icon={<Icon name="HelpOutline" size={16} />} label="Help" isCollapsed={isCollapsed} />

        </div>
      </div>

      {/* Subscription Renewal Card */}
      <SubscriptionRenewalCard isCollapsed={isCollapsed} />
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
          <SheetContent side="left" className="w-64 p-0">
            {sidebarContent}
          </SheetContent>
        </Sheet>
      </>
    )
  }

  // Desktop sidebar
  return (
    <aside
      className={cn(
        "relative h-screen bg-sidebar transition-all duration-normal ease-in-out group",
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

