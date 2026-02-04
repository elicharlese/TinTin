"use client"

import { useMemo, useState } from "react"
import { z } from "zod"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  BadgeCheck,
  Briefcase,
  Building2,
  CalendarDays,
  Landmark,
  Plus,
  TrendingUp,
  type LucideIcon,
} from "lucide-react"
import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const IPO_STATES = ["draft", "filed", "roadshow", "priced", "completed"] as const

type IPOStatus = (typeof IPO_STATES)[number]

const ipoFormSchema = z.object({
  company: z.string().min(1, "Company name is required"),
  exchange: z.string().min(1, "Exchange is required"),
  targetRaise: z.coerce.number().positive("Target raise must be greater than zero"),
  bankers: z.string().min(1, "Lead bankers are required"),
  filingDate: z
    .string()
    .min(1, "Filing date is required")
    .refine((value) => !Number.isNaN(Date.parse(value)), { message: "Enter a valid date" }),
  status: z.enum(IPO_STATES),
})

type IPOFormValues = z.infer<typeof ipoFormSchema>
type IPOEntry = IPOFormValues & { id: string }
type SortableKey = Exclude<keyof IPOEntry, "id">

const MOCK_IPOS: IPOEntry[] = [
  {
    id: "ipo-nyco",
    company: "Northwind Cybernetics",
    exchange: "NASDAQ",
    targetRaise: 450000000,
    bankers: "Citadel Partners",
    filingDate: "2025-01-15",
    status: "draft",
  },
  {
    id: "ipo-zenworks",
    company: "ZenWorks Health",
    exchange: "NYSE",
    targetRaise: 320000000,
    bankers: "Harbor & Co.",
    filingDate: "2025-02-03",
    status: "filed",
  },
  {
    id: "ipo-hyperloop",
    company: "Hyperloop Transit",
    exchange: "NYSE",
    targetRaise: 1250000000,
    bankers: "Aurora Banking Group",
    filingDate: "2025-03-21",
    status: "roadshow",
  },
  {
    id: "ipo-solargrid",
    company: "SolarGrid Power",
    exchange: "NASDAQ",
    targetRaise: 680000000,
    bankers: "Northstar Capital",
    filingDate: "2025-04-18",
    status: "priced",
  },
  {
    id: "ipo-deepsight",
    company: "DeepSight AI",
    exchange: "NASDAQ",
    targetRaise: 890000000,
    bankers: "Vertex Securities",
    filingDate: "2025-05-09",
    status: "completed",
  },
]

const statusBadges: Record<IPOStatus, string> = {
  draft: "bg-slate-100 text-slate-700 dark:bg-slate-900/40 dark:text-slate-200",
  filed: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-200",
  roadshow: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-200",
  priced: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-200",
  completed: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-200",
}

const formatCurrency = (value: number) =>
  value.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 })

const formatDate = (date: string) => new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })

export function IposPage() {
  const [ipoEntries, setIpoEntries] = useState<IPOEntry[]>([])
  const [statusFilter, setStatusFilter] = useState<IPOStatus | "all">("all")
  const [searchTerm, setSearchTerm] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [formValues, setFormValues] = useState<IPOFormValues>({
    company: "",
    exchange: "",
    targetRaise: 0,
    bankers: "",
    filingDate: "",
    status: "draft",
  })
  const [formErrors, setFormErrors] = useState<Partial<Record<keyof IPOFormValues, string>>>({})
  const [sortConfig, setSortConfig] = useState<{ key: SortableKey; direction: "asc" | "desc" }>({
    key: "company",
    direction: "asc",
  })

  const ipos = useMemo(() => {
    const filtered = ipoEntries.filter((entry) => {
      const matchesStatus = statusFilter === "all" || entry.status === statusFilter
      const matchesSearch = entry.company.toLowerCase().includes(searchTerm.toLowerCase())
      return matchesStatus && matchesSearch
    })

    const getComparableValue = (entry: IPOEntry, key: SortableKey) => {
      const value = entry[key]
      if (key === "targetRaise") {
        return value
      }
      if (key === "filingDate") {
        return new Date(value).getTime()
      }
      if (key === "status") {
        return IPO_STATES.indexOf(value as IPOStatus)
      }
      return value.toString().toLowerCase()
    }

    const sorted = [...filtered].sort((a, b) => {
      const aValue = getComparableValue(a, sortConfig.key)
      const bValue = getComparableValue(b, sortConfig.key)

      if (typeof aValue === "number" && typeof bValue === "number") {
        return sortConfig.direction === "asc" ? aValue - bValue : bValue - aValue
      }

      return sortConfig.direction === "asc"
        ? String(aValue).localeCompare(String(bValue))
        : String(bValue).localeCompare(String(aValue))
    })

    return sorted
  }, [ipoEntries, statusFilter, searchTerm, sortConfig])

  const toggleSort = (key: SortableKey) => {
    setSortConfig((prev) => {
      if (prev.key === key) {
        return { key, direction: prev.direction === "asc" ? "desc" : "asc" }
      }
      return { key, direction: "asc" }
    })
  }

  const columnMeta: { key: SortableKey; label: string; icon: LucideIcon }[] = [
    { key: "company", label: "Company", icon: Building2 },
    { key: "exchange", label: "Exchange", icon: Landmark },
    { key: "targetRaise", label: "Target raise", icon: TrendingUp },
    { key: "bankers", label: "Lead bankers", icon: Briefcase },
    { key: "filingDate", label: "Filing date", icon: CalendarDays },
    { key: "status", label: "Status", icon: BadgeCheck },
  ]

  const resetForm = () => {
    setFormValues({
      company: "",
      exchange: "",
      targetRaise: 0,
      bankers: "",
      filingDate: "",
      status: "draft",
    })
    setFormErrors({})
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const parsed = ipoFormSchema.safeParse(formValues)

    if (!parsed.success) {
      const errors: Partial<Record<keyof IPOFormValues, string>> = {}
      parsed.error.issues.forEach((issue) => {
        const field = issue.path[0] as keyof IPOFormValues
        errors[field] = issue.message
      })
      setFormErrors(errors)
      return
    }

    const newEntry: IPOEntry = {
      id: `ipo-${Date.now()}`,
      ...parsed.data,
    }

    setIpoEntries((prev) => [...prev, newEntry])
    setIsDialogOpen(false)
    resetForm()
  }

  const handleInputChange = <K extends keyof IPOFormValues>(field: K, value: IPOFormValues[K]) => {
    setFormValues((prev) => ({
      ...prev,
      [field]: value,
    }))
    setFormErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  return (
    <div className="space-y-6 p-6 text-foreground dark:text-white">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold">IPOs</h1>
          <p className="text-muted-foreground dark:text-white/70">Monitor upcoming offerings and manage deal flow</p>
        </div>
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-4">
          <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as IPOStatus | "all")}>
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="All statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {IPO_STATES.map((status) => (
                <SelectItem key={status} value={status}>
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Input
            placeholder="Search companies"
            className="w-[220px]"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
          <Dialog open={isDialogOpen} onOpenChange={(open) => {
            setIsDialogOpen(open)
            if (!open) {
              resetForm()
            }
          }}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                New IPO
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>Create IPO entry</DialogTitle>
                <DialogDescription>Capture the key deal details so you can track new offerings.</DialogDescription>
              </DialogHeader>
              <form className="space-y-4" onSubmit={handleSubmit}>
                <div className="space-y-2">
                  <Label htmlFor="company">Company</Label>
                  <Input
                    id="company"
                    value={formValues.company}
                    onChange={(event) => handleInputChange("company", event.target.value)}
                    aria-invalid={Boolean(formErrors.company)}
                  />
                  {formErrors.company && <p className="text-sm text-destructive">{formErrors.company}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="exchange">Exchange</Label>
                  <Input
                    id="exchange"
                    value={formValues.exchange}
                    onChange={(event) => handleInputChange("exchange", event.target.value)}
                    aria-invalid={Boolean(formErrors.exchange)}
                  />
                  {formErrors.exchange && <p className="text-sm text-destructive">{formErrors.exchange}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="targetRaise">Target raise (USD)</Label>
                  <Input
                    id="targetRaise"
                    type="number"
                    min={0}
                    value={formValues.targetRaise === 0 ? "" : formValues.targetRaise}
                    onChange={(event) =>
                      handleInputChange("targetRaise", event.target.value === "" ? 0 : Number(event.target.value))
                    }
                    aria-invalid={Boolean(formErrors.targetRaise)}
                  />
                  {formErrors.targetRaise && <p className="text-sm text-destructive">{formErrors.targetRaise}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bankers">Lead bankers</Label>
                  <Input
                    id="bankers"
                    value={formValues.bankers}
                    onChange={(event) => handleInputChange("bankers", event.target.value)}
                    aria-invalid={Boolean(formErrors.bankers)}
                  />
                  {formErrors.bankers && <p className="text-sm text-destructive">{formErrors.bankers}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="filingDate">Filing date</Label>
                  <Input
                    id="filingDate"
                    type="date"
                    value={formValues.filingDate}
                    onChange={(event) => handleInputChange("filingDate", event.target.value)}
                    aria-invalid={Boolean(formErrors.filingDate)}
                  />
                  {formErrors.filingDate && <p className="text-sm text-destructive">{formErrors.filingDate}</p>}
                </div>
                <div className="space-y-2">
                  <Label>Status</Label>
                  <Select value={formValues.status} onValueChange={(value) => handleInputChange("status", value as IPOStatus)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      {IPO_STATES.map((status) => (
                        <SelectItem key={status} value={status}>
                          {status.charAt(0).toUpperCase() + status.slice(1)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {formErrors.status && <p className="text-sm text-destructive">{formErrors.status}</p>}
                </div>
                <DialogFooter>
                  <Button type="submit" className="w-full">
                    Save IPO
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <TableContainer
        component={Paper}
        elevation={0}
        className="rounded-2xl border border-border/40 bg-card/60 text-foreground dark:text-white"
        sx={{ bgcolor: "transparent", backgroundImage: "none", borderRadius: 2 }}
      >
        <Table
          size="small"
          aria-label="IPOs table"
          className="text-foreground dark:text-white"
          sx={(theme) => ({
            color: "inherit",
            "& .MuiTableCell-root": {
              color: "inherit",
              borderColor: theme.palette.mode === "dark" ? "rgba(255, 255, 255, 0.12)" : "rgba(148, 163, 184, 0.2)",
              paddingTop: theme.spacing(2.5),
              paddingBottom: theme.spacing(2.5),
              fontSize: "0.95rem",
            },
            "& thead .MuiTableCell-root": {
              color: "inherit",
              backgroundColor: theme.palette.mode === "dark" ? "rgba(255,255,255,0.04)" : "rgba(148,163,184,0.08)",
              paddingTop: theme.spacing(2),
              paddingBottom: theme.spacing(2),
            },
          })}
        >
          <TableHead>
            <TableRow>
              {columnMeta.map(({ key, label, icon: Icon }) => {
                const isActive = sortConfig.key === key
                const SortIndicator = isActive ? (sortConfig.direction === "asc" ? ArrowUp : ArrowDown) : ArrowUpDown
                const cellProps =
                  key === "targetRaise"
                    ? { align: "right" as const }
                    : key === "status"
                      ? { align: "center" as const }
                      : {}

                return (
                  <TableCell key={key} sx={{ fontWeight: 600, bgcolor: "action.hover" }} {...cellProps}>
                    <button
                      type="button"
                      onClick={() => toggleSort(key)}
                      className={cn(
                        "flex items-center gap-2 text-sm font-medium text-foreground transition-colors",
                        "hover:text-primary"
                      )}
                    >
                      <Icon className="h-4 w-4 text-muted-foreground" />
                      <span>{label}</span>
                      <SortIndicator className={cn("h-3.5 w-3.5 text-muted-foreground", isActive && "text-primary")} />
                    </button>
                  </TableCell>
                )
              })}
            </TableRow>
          </TableHead>
          <TableBody>
            {ipos.map((ipo) => (
              <TableRow key={ipo.id} hover>
                <TableCell>{ipo.company}</TableCell>
                <TableCell>{ipo.exchange}</TableCell>
                <TableCell align="right">{formatCurrency(ipo.targetRaise)}</TableCell>
                <TableCell>{ipo.bankers}</TableCell>
                <TableCell>{formatDate(ipo.filingDate)}</TableCell>
                <TableCell align="center">
                  <span className={`text-xs font-medium px-2 py-1 rounded ${statusBadges[ipo.status]}`}>{ipo.status}</span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </div>
  )
}