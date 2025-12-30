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

interface SidebarProps {
  className?: string
}

export default function Sidebar({ className }: SidebarProps) {
  const pathname = usePathname()
  const isMobile = useIsMobile()
  const { isCollapsed, toggleCollapsed } = useSidebarContext()
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const initials = user?.name
    ? user.name
        .split(" ")
        .map((part) => part.charAt(0))
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "D"

  // Close the mobile sidebar when navigating
  useEffect(() => {
    setOpen(false)
  }, [pathname])

  const sidebarContent = (
    <div className={cn("flex h-full flex-col gap-2 overflow-visible", className)}>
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
            <TinCanLogo className={cn("h-6 w-6 text-primary", isCollapsed ? "" : "ml-0")} />
          </div>

          {/* Toggle button that shows on hover when collapsed - positioned over logo */}
          {isCollapsed && (
            <button
              onClick={toggleCollapsed}
              className={cn(
                "absolute inset-0 flex items-center justify-center rounded-md p-[5px] text-muted-foreground hover:bg-muted hover:text-foreground transition-all opacity-0 group-hover:opacity-100",
              )}
              aria-label="Toggle sidebar"
            >
              <ChevronRightIcon sx={{ fontSize: 16 }} />
            </button>
          )}

          {!isCollapsed && <span className="text-primary font-bold">TinTin</span>}
        </div>

        {/* Toggle button - visible on far right when open */}
        {!isCollapsed && (
          <button
            onClick={toggleCollapsed}
            className="flex items-center justify-center rounded-md p-[5px] text-muted-foreground hover:bg-muted hover:text-foreground transition-all"
            aria-label="Toggle sidebar"
          >
            <ChevronLeftIcon sx={{ fontSize: 16 }} />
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
          <NavItem
            href="/accounts"
            icon={<Icon name="AccountBalanceWallet" size={16} />}
            label="Accounts"
            isCollapsed={isCollapsed}
          />
          <NavItem href="/budget" icon={<Icon name="PieChart" size={16} />} label="Budget" isCollapsed={isCollapsed} />
          <NavItem
            href="/alerts"
            icon={<Icon name="Notifications" size={16} />}
            label="Alerts"
            isCollapsed={isCollapsed}
          />

          <p className={cn("mb-1 mt-4 text-xs font-semibold", isCollapsed ? "sr-only" : "")}>ANALYSIS</p>
          <NavItem
            href="/investments"
            icon={<Icon name="ShowChart" size={16} />}
            label="Investments"
            isCollapsed={isCollapsed}
          />
          <NavItem href="/reports" icon={<Icon name="BarChart" size={16} />} label="Reports" isCollapsed={isCollapsed} />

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

        </div>
      </div>
      {user && (
        <div className="mt-auto w-full px-4 pb-3 pt-2">
          <Link
            href="/profile"
            className={cn(
              isCollapsed
                ? "mx-auto flex h-12 w-12 items-center justify-center rounded-full text-primary transition hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                : "group block w-full rounded-3xl border border-border/40 bg-card/90 p-4 text-foreground transition hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
            )}
            aria-label="View profile"
          >
            {isCollapsed ? (
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/20 text-sm font-semibold text-primary">
                {initials}
              </span>
            ) : (
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/20 text-base font-semibold text-primary">
                    {initials}
                  </span>
                  <div className="flex flex-1 flex-col">
                    <p className="text-sm font-semibold leading-tight">{user.name}</p>
                    <p className="text-xs text-muted-foreground">{user.email ?? "manage@tintin.app"}</p>
                  </div>
                </div>
                <div className="rounded-2xl bg-muted/40 p-3 text-xs text-muted-foreground">
                  <div className="space-y-2 text-[11px]">
                    <div>
                      <p className="uppercase tracking-[0.25em] text-[9px] text-muted-foreground/80">Usage</p>
                      <div className="mt-1 h-1.5 rounded-full bg-white/10">
                        <div className="h-full w-2/3 rounded-full bg-primary/80" />
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="uppercase tracking-[0.25em] text-[9px] text-muted-foreground/80">Next Bill</p>
                      <p className="text-xs font-semibold text-foreground">Jan 14</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </Link>
        </div>
      )}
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
        "h-screen bg-sidebar transition-all duration-normal ease-in-out group",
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
}

function NavItem({ href, icon, label, isCollapsed }: NavItemProps) {
  const pathname = usePathname()

  // Fix the active state detection logic
  const isActive =
    pathname === href || (href !== "/app" && pathname.startsWith(href)) || (href === "/app" && pathname === "/app")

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

