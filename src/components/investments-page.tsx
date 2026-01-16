"use client"

import type React from "react"

import { useEffect, useRef, useState } from "react"
import { z } from "zod"
import {
  Plus,
  TrendingUp,
  TrendingDown,
  DollarSign,
  BarChart2,
  Edit,
  Trash2,
  Share2,
  Copy,
  BarChart,
  ArrowUpDown,
  Filter,
  Download,
  Bitcoin,
  Tag,
  MoreHorizontal,
  Star,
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "@/components/ui/use-toast"
import { cn } from "@/lib/utils"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"
import { CryptoDashboard } from "@/components/crypto-dashboard"
import { AdvancedChart } from "@/components/advanced-chart"
import { useAuth } from "@/hooks/use-auth"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

// Types
interface Investment {
  id: string
  name: string
  type: "stock" | "etf" | "mutual_fund" | "crypto" | "bond" | "other"
  ticker: string
  shares: number
  costBasis: number
  currentValue: number
  purchaseDate: string
  notes?: string
  tags?: string[]
}

interface InvestmentProfile {
  id: string
  name: string
  type: "real" | "paper"
  description?: string
  createdAt: string
  updatedAt: string
  isPublic: boolean
  isDefault: boolean
  institution?: string
  color?: string
  icon?: string
  investments: Investment[]
  performance?: PerformanceData[]
  totalValue: number
  totalCost: number
  totalGain: number
  totalGainPercentage: number
}

interface PerformanceData {
  date: string
  value: number
}

interface Tag {
  id: string
  name: string
  color: string
}

const generatePerformanceData = (profile: InvestmentProfile): any[] => {
  // Generate sample performance data for the chart
  const data = []
  const days = 30 // Last 30 days

  for (let i = days; i >= 0; i--) {
    const date = new Date()
    date.setDate(date.getDate() - i)

    const dataPoint: any = {
      date: date.toISOString().split('T')[0], // YYYY-MM-DD format
    }

    // Add portfolio value (simplified)
    dataPoint.portfolio = profile.totalValue * (0.95 + Math.random() * 0.1) // ±5% variation

    // Add individual investment values
    profile.investments.forEach(investment => {
      dataPoint[investment.name] = investment.currentValue * (0.95 + Math.random() * 0.1)
    })

    data.push(dataPoint)
  }

  return data
}

const generatePerformanceDataLegacy = (startValue: number, _growthRate?: number): PerformanceData[] => {
  return [{ date: new Date().toISOString(), value: startValue }]
}

// Allocation data
const generateAllocationData = (investments: Investment[]) => {
  const typeMap: Record<string, number> = {}

  investments.forEach((inv) => {
    if (typeMap[inv.type]) {
      typeMap[inv.type] += inv.currentValue
    } else {
      typeMap[inv.type] = inv.currentValue
    }
  })

  return Object.entries(typeMap).map(([name, value]) => ({
    name: name.replace("_", " "),
    value,
  }))
}

// Colors for pie chart
const COLORS = ["#4ade80", "#60a5fa", "#f87171", "#facc15", "#a78bfa", "#34d399"]

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

const signedCurrencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  signDisplay: "always",
})

const formatCurrency = (value?: number) => {
  if (typeof value !== "number" || !Number.isFinite(value)) return "$0.00"
  return currencyFormatter.format(value)
}

const formatSignedCurrency = (value?: number) => {
  if (typeof value !== "number" || !Number.isFinite(value)) return "$0.00"
  return signedCurrencyFormatter.format(value)
}

const formatPercentage = (value?: number) => {
  if (typeof value !== "number" || !Number.isFinite(value)) return "0.00%"
  return `${value.toFixed(2)}%`
}

export function InvestmentsPage() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [profiles, setProfiles] = useState<InvestmentProfile[]>([])
  const [selectedProfileId, setSelectedProfileId] = useState<string>("")
  const initialTabRef = useRef<string>(searchParams.get("view") === "crypto" ? "crypto" : "stocks")
  const [activeTab, setActiveTab] = useState<string>(initialTabRef.current)
  const [isAddingInvestment, setIsAddingInvestment] = useState(false)
  const [isAddingProfile, setIsAddingProfile] = useState(false)
  const [isEditingProfile, setIsEditingProfile] = useState<string | null>(null)
  const [editingInvestment, setEditingInvestment] = useState<string | null>(null)
  const [isComparing, setIsComparing] = useState(false)
  const [compareProfiles, setCompareProfiles] = useState<string[]>([])
  const [availableTags, setAvailableTags] = useState<Tag[]>([])
  const [tagManagerInvestmentId, setTagManagerInvestmentId] = useState<string | null>(null)
  const [tagManagerSelection, setTagManagerSelection] = useState<string[]>([])

  // Form state for investments
  const [name, setName] = useState("")
  const [type, setType] = useState<"stock" | "etf" | "mutual_fund" | "crypto" | "bond" | "other">("stock")
  const [ticker, setTicker] = useState("")
  const [shares, setShares] = useState("")
  const [costBasis, setCostBasis] = useState("")
  const [currentValue, setCurrentValue] = useState("")
  const [purchaseDate, setPurchaseDate] = useState("")
  const [notes, setNotes] = useState("")
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [newTagName, setNewTagName] = useState("")
  const [newTagColor, setNewTagColor] = useState("#6366f1")

  // Form state for profiles
  const [profileName, setProfileName] = useState("")
  const [profileType, setProfileType] = useState<"real" | "paper">("paper")
  const [profileDescription, setProfileDescription] = useState("")
  const [profileInstitution, setProfileInstitution] = useState("")
  const [profileColor, setProfileColor] = useState("#4ade80")
  const [profileIsPublic, setProfileIsPublic] = useState(false)

  const investmentSchema = z.object({
    name: z.string().trim().min(1),
    type: z.enum(["stock", "etf", "mutual_fund", "crypto", "bond", "other"]),
    ticker: z.string().trim().min(1),
    shares: z.preprocess(
      (value) => (typeof value === "string" ? Number.parseFloat(value) : value),
      z.number().positive(),
    ),
    costBasis: z.preprocess(
      (value) => (typeof value === "string" ? Number.parseFloat(value) : value),
      z.number().positive(),
    ),
    currentValue: z.preprocess(
      (value) => (typeof value === "string" ? Number.parseFloat(value) : value),
      z.number().positive(),
    ),
    purchaseDate: z.string().trim().min(1),
    notes: z.string().trim().optional(),
  })

  const profileSchema = z.object({
    name: z.string().trim().min(1),
    type: z.enum(["real", "paper"]),
    description: z.string().trim().optional(),
    institution: z.string().trim().optional(),
    color: z.string().trim().optional(),
    isPublic: z.boolean(),
  })

  useEffect(() => {
    if (!selectedProfileId && profiles.length > 0) {
      setSelectedProfileId(profiles[0].id)
    }
  }, [profiles, selectedProfileId])

  // Get the selected profile
  const selectedProfile = profiles.find((p) => p.id === selectedProfileId) || profiles[0]
  const tagManagementInvestment = selectedProfile?.investments.find((inv) => inv.id === tagManagerInvestmentId)

  // Reset investment form
  const resetInvestmentForm = () => {
    setName("")
    setType("stock")
    setTicker("")
    setShares("")
    setCostBasis("")
    setCurrentValue("")
    setPurchaseDate("")
    setNotes("")
    setSelectedTags([])
  }

  // Reset profile form
  const resetProfileForm = () => {
    setProfileName("")
    setProfileType("paper")
    setProfileDescription("")
    setProfileInstitution("")
    setProfileColor("#4ade80")
    setProfileIsPublic(false)
  }

  const openTagManager = (investmentId: string) => {
    const investment = selectedProfile?.investments.find((inv) => inv.id === investmentId)
    if (!investment) {
      return
    }
    setTagManagerInvestmentId(investmentId)
    setTagManagerSelection(investment.tags ?? [])
    setNewTagName("")
    setNewTagColor("#6366f1")
  }

  const closeTagManager = () => {
    setTagManagerInvestmentId(null)
    setTagManagerSelection([])
    setNewTagName("")
    setNewTagColor("#6366f1")
  }

  const toggleTagSelection = (tagId: string) => {
    setTagManagerSelection((prev) => (prev.includes(tagId) ? prev.filter((id) => id !== tagId) : [...prev, tagId]))
  }

  const handleAddCustomTag = () => {
    const trimmedName = newTagName.trim()
    if (!trimmedName) {
      toast({
        variant: "destructive",
        title: "Tag needs a name",
        description: "Please enter a name before creating a custom tag.",
      })
      return
    }

    const normalizedId = `${trimmedName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString(36)}`
    const newTag: Tag = {
      id: normalizedId,
      name: trimmedName,
      color: newTagColor,
    }

    setAvailableTags((prev) => [...prev, newTag])
    setTagManagerSelection((prev) => [...prev, normalizedId])
    setNewTagName("")
    toast({
      title: "Tag created",
      description: `"${trimmedName}" was added to your tag library.`,
    })
  }

  const saveTagsForInvestment = () => {
    if (!tagManagerInvestmentId) {
      return
    }

    setProfiles((prevProfiles) =>
      prevProfiles.map((profile) => {
        if (profile.id !== selectedProfileId) {
          return profile
        }

        const updatedInvestments = profile.investments.map((inv) =>
          inv.id === tagManagerInvestmentId ? { ...inv, tags: [...tagManagerSelection] } : inv,
        )

        return {
          ...profile,
          investments: updatedInvestments,
          updatedAt: new Date().toISOString(),
        }
      }),
    )

    toast({
      title: "Tags updated",
      description: "Investment tags have been saved.",
    })

    closeTagManager()
  }

  const handleDuplicateInvestment = (investmentId: string) => {
    const profile = profiles.find((p) => p.id === selectedProfileId)
    if (!profile) return

    const targetInvestment = profile.investments.find((inv) => inv.id === investmentId)
    if (!targetInvestment) return

    const duplicatedInvestment: Investment = {
      ...targetInvestment,
      id: `${targetInvestment.id}-${Date.now().toString(36)}`,
      name: `${targetInvestment.name} (Copy)`,
      purchaseDate: targetInvestment.purchaseDate,
    }

    setProfiles((prevProfiles) =>
      prevProfiles.map((currentProfile) => {
        if (currentProfile.id !== profile.id) {
          return currentProfile
        }

        const updatedInvestments = [...currentProfile.investments, duplicatedInvestment]
        const totalCost = updatedInvestments.reduce((sum, inv) => sum + inv.costBasis, 0)
        const totalValue = updatedInvestments.reduce((sum, inv) => sum + inv.currentValue, 0)
        const totalGain = totalValue - totalCost
        const totalGainPercentage = totalCost > 0 ? (totalGain / totalCost) * 100 : 0

        return {
          ...currentProfile,
          investments: updatedInvestments,
          totalCost,
          totalValue,
          totalGain,
          totalGainPercentage,
          updatedAt: new Date().toISOString(),
        }
      }),
    )

    toast({
      title: "Investment duplicated",
      description: `${targetInvestment.name} was duplicated in this profile.`,
    })
  }

  const copyTextToClipboard = async (text: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }

    if (typeof document === "undefined") return false

    const textarea = document.createElement("textarea")
    textarea.value = text
    textarea.setAttribute("readonly", "")
    textarea.style.position = "fixed"
    textarea.style.top = "-1000px"
    textarea.style.opacity = "0"
    document.body.appendChild(textarea)

    textarea.select()
    const successful = document.execCommand("copy")
    document.body.removeChild(textarea)
    return successful
  }

  const handleShareInvestment = async (investment: Investment) => {
    const shareText = [
      `Investment: ${investment.name}`,
      `Ticker: ${investment.ticker}`,
      `Shares: ${investment.shares}`,
      `Cost basis: $${investment.costBasis.toLocaleString()}`,
      `Current value: $${investment.currentValue.toLocaleString()}`,
      `Gain/Loss: $${(investment.currentValue - investment.costBasis).toLocaleString()}`,
      investment.tags && investment.tags.length > 0 ? `Tags: ${investment.tags.join(", ")}` : null,
    ]
      .filter(Boolean)
      .join("\n")

    try {
      const copied = await copyTextToClipboard(shareText)

      if (!copied) {
        throw new Error("Clipboard unavailable")
      }

      toast({
        title: "Investment copied",
        description: "Details copied to your clipboard.",
      })
    } catch (error) {
      const message = error instanceof Error ? error.message : "Clipboard access was blocked"
      toast({
        variant: "destructive",
        title: "Unable to copy",
        description: `${message}. Please copy manually.`,
      })
    }
  }

  // Load investment data for editing
  const loadInvestmentForEditing = (profileId: string, investmentId: string) => {
    const profile = profiles.find((p) => p.id === profileId)
    if (!profile) return

    const investment = profile.investments.find((i) => i.id === investmentId)
    if (!investment) return

    setName(investment.name)
    setType(investment.type)
    setTicker(investment.ticker)
    setShares(investment.shares.toString())
    setCostBasis(investment.costBasis.toString())
    setCurrentValue(investment.currentValue.toString())
    setPurchaseDate(investment.purchaseDate)
    setNotes(investment.notes || "")
    setSelectedTags(investment.tags || [])
    setEditingInvestment(investmentId)
  }

  // Load profile data for editing
  const loadProfileForEditing = (profileId: string) => {
    const profile = profiles.find((p) => p.id === profileId)
    if (!profile) return

    setProfileName(profile.name)
    setProfileType(profile.type)
    setProfileDescription(profile.description || "")
    setProfileInstitution(profile.institution || "")
    setProfileColor(profile.color || "#4ade80")
    setProfileIsPublic(profile.isPublic)
    setIsEditingProfile(profileId)
  }

  // Handle investment form submission
  const handleInvestmentSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    try {
      if (!selectedProfileId) {
        toast({
          variant: "destructive",
          title: "Select a profile",
          description: "Create or select an investment profile before adding investments.",
        })
        return
      }

      const parsed = investmentSchema.safeParse({
        name,
        type,
        ticker,
        shares,
        costBasis,
        currentValue,
        purchaseDate,
        notes: notes.trim() || undefined,
      })

      if (!parsed.success) {
        toast({
          variant: "destructive",
          title: "Invalid investment",
          description: "Please check the form fields and try again",
        })
        return
      }

      const {
        name: validatedName,
        type: validatedType,
        ticker: validatedTicker,
        shares: sharesValue,
        costBasis: costBasisValue,
        currentValue: currentValueValue,
        purchaseDate: validatedPurchaseDate,
        notes: validatedNotes,
      } = parsed.data

      const newInvestment: Investment = {
        id: editingInvestment || ticker.toLowerCase() + Date.now(),
        name: validatedName,
        type: validatedType,
        ticker: validatedTicker.toUpperCase(),
        shares: sharesValue,
        costBasis: costBasisValue,
        currentValue: currentValueValue,
        purchaseDate: validatedPurchaseDate,
        notes: validatedNotes,
        tags: selectedTags.length > 0 ? selectedTags : undefined,
      }

      setProfiles((prevProfiles) => {
        return prevProfiles.map((profile) => {
          if (profile.id !== selectedProfileId) return profile

          let updatedInvestments: Investment[]

          if (editingInvestment) {
            updatedInvestments = profile.investments.map((inv) => (inv.id === editingInvestment ? newInvestment : inv))
          } else {
            updatedInvestments = [...profile.investments, newInvestment]
          }

          // Recalculate totals
          const totalCost = updatedInvestments.reduce((sum, inv) => sum + inv.costBasis, 0)
          const totalValue = updatedInvestments.reduce((sum, inv) => sum + inv.currentValue, 0)
          const totalGain = totalValue - totalCost
          const totalGainPercentage = totalCost > 0 ? (totalGain / totalCost) * 100 : 0

          return {
            ...profile,
            investments: updatedInvestments,
            totalCost,
            totalValue,
            totalGain,
            totalGainPercentage,
            updatedAt: new Date().toISOString(),
          }
        })
      })

      toast({
        title: editingInvestment ? "Investment updated" : "Investment added",
        description: editingInvestment
          ? "Your investment has been updated successfully"
          : "Your new investment has been added successfully",
      })

      resetInvestmentForm()
      setIsAddingInvestment(false)
      setEditingInvestment(null)
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to save investment",
      })
    }
  }

  // Handle profile form submission
  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    try {
      const parsed = profileSchema.safeParse({
        name: profileName,
        type: profileType,
        description: profileDescription.trim() || undefined,
        institution: profileInstitution.trim() || undefined,
        color: profileColor,
        isPublic: profileIsPublic,
      })

      if (!parsed.success) {
        toast({
          variant: "destructive",
          title: "Invalid name",
          description: "Please enter a valid name for the profile",
        })
        return
      }

      const { name: validatedName, type: validatedType, description, institution, color, isPublic } = parsed.data

      const now = new Date().toISOString()

      if (isEditingProfile) {
        setProfiles((prevProfiles) => {
          return prevProfiles.map((profile) => {
            if (profile.id !== isEditingProfile) return profile

            return {
              ...profile,
              name: validatedName,
              type: validatedType,
              description,
              institution,
              color,
              isPublic,
              updatedAt: now,
            }
          })
        })

        toast({
          title: "Profile updated",
          description: "Your investment profile has been updated successfully",
        })
      } else {
        const newProfile: InvestmentProfile = {
          id: `profile-${Date.now()}`,
          name: validatedName,
          type: validatedType,
          description,
          institution,
          color,
          isPublic,
          isDefault: false,
          createdAt: now,
          updatedAt: now,
          investments: [],
          totalCost: 0,
          totalValue: 0,
          totalGain: 0,
          totalGainPercentage: 0,
          performance: generatePerformanceDataLegacy(10000, 0.04),
        }

        setProfiles((prevProfiles) => [...prevProfiles, newProfile])
        setSelectedProfileId(newProfile.id)

        toast({
          title: "Profile created",
          description: "Your new investment profile has been created successfully",
        })
      }

      resetProfileForm()
      setIsAddingProfile(false)
      setIsEditingProfile(null)
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to save profile",
      })
    }
  }

  // Handle investment deletion
  const handleDeleteInvestment = (investmentId: string) => {
    if (confirm("Are you sure you want to delete this investment?")) {
      setProfiles((prevProfiles) => {
        return prevProfiles.map((profile) => {
          if (profile.id !== selectedProfileId) return profile

          const updatedInvestments = profile.investments.filter((inv) => inv.id !== investmentId)

          // Recalculate totals
          const totalCost = updatedInvestments.reduce((sum, inv) => sum + inv.costBasis, 0)
          const totalValue = updatedInvestments.reduce((sum, inv) => sum + inv.currentValue, 0)
          const totalGain = totalValue - totalCost
          const totalGainPercentage = totalCost > 0 ? (totalGain / totalCost) * 100 : 0

          return {
            ...profile,
            investments: updatedInvestments,
            totalCost,
            totalValue,
            totalGain,
            totalGainPercentage,
            updatedAt: new Date().toISOString(),
          }
        })
      })

      toast({
        title: "Investment deleted",
        description: "Your investment has been deleted successfully",
      })
    }
  }

  // Handle profile deletion
  const handleDeleteProfile = (profileId: string) => {
    if (profiles.length <= 1) {
      toast({
        variant: "destructive",
        title: "Cannot delete profile",
        description: "You must have at least one investment profile",
      })
      return
    }

    if (confirm("Are you sure you want to delete this profile? This action cannot be undone.")) {
      const updatedProfiles = profiles.filter((p) => p.id !== profileId)
      setProfiles(updatedProfiles)

      // If we're deleting the selected profile, select another one
      if (selectedProfileId === profileId) {
        setSelectedProfileId(updatedProfiles[0].id)
      }

      toast({
        title: "Profile deleted",
        description: "Your investment profile has been deleted successfully",
      })
    }
  }

  // Handle setting a profile as default
  const handleSetDefaultProfile = (profileId: string) => {
    setProfiles((prevProfiles) => {
      return prevProfiles.map((profile) => ({
        ...profile,
        isDefault: profile.id === profileId,
      }))
    })

    toast({
      title: "Default profile set",
      description: "Your default investment profile has been updated",
    })
  }

  // Toggle profile in comparison
  const toggleProfileComparison = (profileId: string) => {
    setCompareProfiles((prev) => {
      if (prev.includes(profileId)) {
        return prev.filter((id) => id !== profileId)
      } else {
        return [...prev, profileId]
      }
    })
  }

  // Get profiles for comparison
  const getComparisonProfiles = () => {
    return compareProfiles.length > 0
      ? profiles.filter((p) => compareProfiles.includes(p.id) && p !== undefined)
      : selectedProfile
        ? [selectedProfile]
        : []
  }

  // Generate comparison data
  const generateComparisonData = () => {
    const comparisonProfiles = getComparisonProfiles()
    if (comparisonProfiles.length === 0) return []

    // Get all unique dates from all profiles
    const allDates = new Set<string>()
    comparisonProfiles.forEach((profile) => {
      if (profile && profile.performance) {
        profile.performance.forEach((perf) => {
          allDates.add(perf.date)
        })
      }
    })

    // Sort dates
    const sortedDates = Array.from(allDates).sort((a, b) => {
      const dateA = new Date(a)
      const dateB = new Date(b)
      return dateA.getTime() - dateB.getTime()
    })

    // Create comparison data
    return sortedDates.map((date) => {
      const dataPoint: any = { date }

      comparisonProfiles.forEach((profile) => {
        if (profile && profile.performance) {
          const perfPoint = profile.performance.find((p) => p.date === date)
          if (perfPoint) {
            dataPoint[profile.name] = perfPoint.value
          }
        }
      })

      return dataPoint
    })
  }

  // Get allocation data for the selected profile
  const allocationData = selectedProfile ? generateAllocationData(selectedProfile.investments) : []

  // Get comparison data
  const comparisonData = generateComparisonData()

  return (
    <div className="p-6 space-y-6 text-foreground">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-[hsl(150,20%,12%)]/80 px-1.5 py-[2px] shadow-[0_1px_12px_rgba(0,0,0,0.35)] ring-1 ring-emerald-300/10 backdrop-blur-sm">
          <TabsTrigger
            value="stocks"
            className="flex items-center gap-2 truncate rounded-xl px-5 py-2 text-sm font-semibold tracking-wide text-emerald-50/80 transition-all duration-200 data-[state=active]:bg-[#8fca7b] data-[state=active]:text-emerald-950 data-[state=active]:shadow-[inset_0_-2px_4px_rgba(0,0,0,0.15)] data-[state=active]:ring-1 data-[state=active]:ring-white/30 hover:text-white"
          >
            <BarChart2 className="h-4 w-4 shrink-0" />
            <span className="truncate">Stocks & ETFs</span>
          </TabsTrigger>
          <TabsTrigger
            value="crypto"
            className="flex items-center gap-2 truncate rounded-xl px-5 py-2 text-sm font-semibold tracking-wide text-emerald-50/80 transition-all duration-200 data-[state=active]:bg-[#8fca7b] data-[state=active]:text-emerald-950 data-[state=active]:shadow-[inset_0_-2px_4px_rgba(0,0,0,0.15)] data-[state=active]:ring-1 data-[state=active]:ring-white/30 hover:text-white"
          >
            <Bitcoin className="h-4 w-4 shrink-0" />
            <span className="truncate">Crypto</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="stocks" className="pt-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-2xl font-bold">Stock Investments</h1>
              <p className="text-muted-foreground">Track and manage your investment portfolios</p>
            </div>

            <div className="flex flex-wrap gap-2">
              <Select value={selectedProfileId} onValueChange={setSelectedProfileId}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder="Select profile" />
                </SelectTrigger>
                <SelectContent>
                  {profiles.map((profile) => (
                    <SelectItem key={profile.id} value={profile.id}>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: profile.color }} />
                        <span>{profile.name}</span>
                        {profile.type === "paper" && (
                          <Badge variant="outline" className="ml-1 text-xs">
                            Paper
                          </Badge>
                        )}
                        {profile.isDefault && (
                          <Badge variant="secondary" className="ml-1 text-xs">
                            Default
                          </Badge>
                        )}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="icon">
                    <MoreHorizontal className="h-4 w-4" />
                    <span className="sr-only">Profile actions</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>Profile Actions</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => loadProfileForEditing(selectedProfileId)}>
                    <Edit className="mr-2 h-4 w-4" />
                    Edit Profile
                  </DropdownMenuItem>
                  {!selectedProfile?.isDefault && (
                    <DropdownMenuItem onClick={() => handleSetDefaultProfile(selectedProfileId)}>
                      <Star className="mr-2 h-4 w-4" />
                      Set as Default
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem onClick={() => setIsComparing(!isComparing)}>
                    <BarChart className="mr-2 h-4 w-4" />
                    {isComparing ? "Exit Comparison Mode" : "Compare Profiles"}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => handleDeleteProfile(selectedProfileId)} className="text-red-600">
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete Profile
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <Button
                onClick={() => {
                  resetProfileForm()
                  setIsAddingProfile(true)
                }}
              >
                <Plus className="mr-2 h-4 w-4" />
                New Profile
              </Button>

              <Button
                disabled={!selectedProfileId}
                onClick={() => {
                  resetInvestmentForm()
                  setIsAddingInvestment(true)
                }}
              >
                <Plus className="mr-2 h-4 w-4" />
                Add Investment
              </Button>
            </div>
          </div>

          {!selectedProfile ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <TrendingUp className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">Create your first profile</h3>
                <p className="text-muted-foreground mb-4 max-w-md">
                  You don’t have any investment profiles yet. Create one to start tracking investments.
                </p>
                <Button
                  onClick={() => {
                    resetProfileForm()
                    setIsAddingProfile(true)
                  }}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  New Profile
                </Button>
              </CardContent>
            </Card>
          ) : selectedProfile.investments.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <TrendingUp className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No Investments Yet</h3>
                <p className="text-muted-foreground mb-4 max-w-md">
                  Start tracking your investments to monitor performance, tag categories, and unlock automation.
                </p>
                <Button
                  disabled={!selectedProfileId}
                  onClick={() => {
                    resetInvestmentForm()
                    setIsAddingInvestment(true)
                  }}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add Your First Investment
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {/* Advanced Chart Section */}
              {selectedProfile?.investments && selectedProfile.investments.length > 0 && (
                <AdvancedChart
                  data={generatePerformanceData(selectedProfile)}
                  title="Portfolio Performance"
                  description="Track your investment portfolio performance over time"
                  height={300}
                  showBrush={true}
                  enableZoom={true}
                  enableFilter={true}
                />
              )}

              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-semibold">
                    {selectedProfile?.type === "paper" ? "Paper Trading Portfolio" : "Investment Portfolio"}
                  </h2>
                  {selectedProfile?.type === "paper" && <Badge variant="outline">Paper Trading</Badge>}
                </div>
                <div className="flex gap-2 flex-wrap">
                  <Button variant="outline" size="sm">
                    <Filter className="mr-2 h-4 w-4" />
                    Filter
                  </Button>
                  <Button variant="outline" size="sm">
                    <ArrowUpDown className="mr-2 h-4 w-4" />
                    Sort
                  </Button>
                  <Button variant="outline" size="sm">
                    <Download className="mr-2 h-4 w-4" />
                    Export
                  </Button>
                </div>
              </div>

              <TableContainer
                component={Paper}
                elevation={0}
                sx={{
                  overflowX: "auto",
                  bgcolor: "transparent",
                  backgroundImage: "none",
                  borderRadius: 2,
                }}
              >
                <Table
                  size="small"
                  aria-label="investments table"
                  sx={(theme) => ({
                    color: theme.palette.mode === "light" ? "hsl(var(--foreground))" : "#fff",
                    "& .MuiTableCell-root": {
                      color: theme.palette.mode === "light" ? "hsl(var(--foreground))" : "#fff",
                      borderColor: "rgba(148, 163, 184, 0.2)",
                    },
                    "& thead .MuiTableCell-root": {
                      color: theme.palette.mode === "light" ? "hsl(var(--foreground))" : "#fff",
                    },
                  })}
                >
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600, bgcolor: "action.hover" }}>Name</TableCell>
                      <TableCell sx={{ fontWeight: 600, bgcolor: "action.hover" }}>Type</TableCell>
                      <TableCell sx={{ fontWeight: 600, bgcolor: "action.hover" }}>Ticker</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600, bgcolor: "action.hover" }}>
                        Shares
                      </TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600, bgcolor: "action.hover" }}>
                        Cost Basis
                      </TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600, bgcolor: "action.hover" }}>
                        Current Value
                      </TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600, bgcolor: "action.hover" }}>
                        Gain/Loss
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600, bgcolor: "action.hover" }}>Tags</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600, bgcolor: "action.hover" }}>
                        Actions
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {selectedProfile?.investments.map((investment) => {
                      const gain = investment.currentValue - investment.costBasis
                      const gainPercentage = (gain / investment.costBasis) * 100

                      return (
                        <TableRow key={investment.id} hover>
                          <TableCell>{investment.name}</TableCell>
                          <TableCell sx={{ textTransform: "capitalize" }}>{investment.type.replace("_", " ")}</TableCell>
                          <TableCell>{investment.ticker}</TableCell>
                          <TableCell align="right">{investment.shares.toLocaleString()}</TableCell>
                          <TableCell align="right">
                            {investment.costBasis.toLocaleString("en-US", {
                              style: "currency",
                              currency: "USD",
                            })}
                          </TableCell>
                          <TableCell align="right">
                            {(investment.currentValue ?? 0).toLocaleString("en-US", {
                              style: "currency",
                              currency: "USD",
                            })}
                          </TableCell>
                          <TableCell
                            align="right"
                            sx={{
                              color: gain >= 0 ? "success.main" : "error.main",
                              fontWeight: 600,
                              whiteSpace: "nowrap",
                            }}
                          >
                            {gain.toLocaleString("en-US", {
                              style: "currency",
                              currency: "USD",
                              signDisplay: "always",
                            })}
                            <span className="text-xs ml-1">({gainPercentage.toFixed(2)}%)</span>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-wrap gap-1">
                              {investment.tags?.map((tagId) => {
                                const tag = availableTags.find((t) => t.id === tagId)
                                return tag ? (
                                  <Badge
                                    key={tag.id}
                                    variant="outline"
                                    className="text-xs"
                                    style={{
                                      borderColor: tag.color,
                                      color: tag.color,
                                    }}
                                  >
                                    {tag.name}
                                  </Badge>
                                ) : null
                              })}
                            </div>
                          </TableCell>
                          <TableCell align="right">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon">
                                  <MoreHorizontal className="h-4 w-4" />
                                  <span className="sr-only">Actions</span>
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem
                                  onClick={() => loadInvestmentForEditing(selectedProfileId, investment.id)}
                                >
                                  <Edit className="mr-2 h-4 w-4" />
                                  Edit Investment
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => openTagManager(investment.id)}>
                                  <Tag className="mr-2 h-4 w-4" />
                                  Manage Tags
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleDuplicateInvestment(investment.id)}>
                                  <Copy className="mr-2 h-4 w-4" />
                                  Duplicate
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleShareInvestment(investment)}>
                                  <Share2 className="mr-2 h-4 w-4" />
                                  Share
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  className="text-red-600"
                                  onClick={() => handleDeleteInvestment(investment.id)}
                                >
                                  <Trash2 className="mr-2 h-4 w-4" />
                                  Delete Investment
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            </div>
          )}

          {/* Your existing grid of cards */}
          <div className="flex gap-4 mt-4">
            <div className="w-1/3">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Invested</CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatCurrency(selectedProfile?.totalCost)}</div>
                  <div className="text-xs text-muted-foreground">Cost basis across all investments</div>
                </CardContent>
              </Card>
            </div>

            <div className="w-1/3">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Current Value</CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatCurrency(selectedProfile?.totalValue)}</div>
                  <div className="text-xs text-muted-foreground">Market value of your portfolio</div>
                </CardContent>
              </Card>
            </div>

            <div className="w-1/3">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Gain/Loss</CardTitle>
                  {selectedProfile?.totalGain >= 0 ? (
                    <TrendingUp className="h-4 w-4 text-green-500" />
                  ) : (
                    <TrendingDown className="h-4 w-4 text-red-500" />
                  )}
                </CardHeader>
                <CardContent>
                  <div
                    className={`text-2xl font-bold ${selectedProfile?.totalGain >= 0 ? "text-green-500" : "text-red-500"}`}
                  >
                    {formatSignedCurrency(selectedProfile?.totalGain)}
                    <span className="text-sm ml-1">({formatPercentage(selectedProfile?.totalGainPercentage)})</span>
                  </div>
                  <div className="text-xs text-muted-foreground">Overall portfolio performance</div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="crypto" className="pt-6">
          <CryptoDashboard />
        </TabsContent>
      </Tabs>

      <Dialog
        open={isAddingProfile || isEditingProfile !== null}
        onOpenChange={(open) => {
          if (!open) {
            setIsAddingProfile(false)
            setIsEditingProfile(null)
            resetProfileForm()
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{isEditingProfile ? "Edit Profile" : "New Profile"}</DialogTitle>
            <DialogDescription>
              {isEditingProfile
                ? "Update your investment profile details."
                : "Create a new investment profile to organize portfolios."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleProfileSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="profile-name">Name</Label>
              <Input
                id="profile-name"
                value={profileName}
                onChange={(event) => setProfileName(event.target.value)}
                placeholder="e.g. Main Portfolio"
                required
              />
            </div>

            <div className="space-y-2">
              <Label>Type</Label>
              <Select value={profileType} onValueChange={(value) => setProfileType(value as "real" | "paper")}> 
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="real">Real</SelectItem>
                  <SelectItem value="paper">Paper</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="profile-institution">Institution</Label>
                <Input
                  id="profile-institution"
                  value={profileInstitution}
                  onChange={(event) => setProfileInstitution(event.target.value)}
                  placeholder="e.g. Fidelity"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="profile-color">Color</Label>
                <Input
                  id="profile-color"
                  type="color"
                  value={profileColor}
                  onChange={(event) => setProfileColor(event.target.value)}
                  className="h-11 p-2"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="profile-description">Description</Label>
              <Input
                id="profile-description"
                value={profileDescription}
                onChange={(event) => setProfileDescription(event.target.value)}
                placeholder="Optional notes about this portfolio"
              />
            </div>

            <div className="flex items-center gap-2">
              <Checkbox
                id="profile-public"
                checked={profileIsPublic}
                onCheckedChange={(checked) => setProfileIsPublic(Boolean(checked))}
              />
              <Label htmlFor="profile-public" className="text-sm font-normal">
                Public profile
              </Label>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsAddingProfile(false)
                  setIsEditingProfile(null)
                  resetProfileForm()
                }}
              >
                Cancel
              </Button>
              <Button type="submit">{isEditingProfile ? "Save" : "Create"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={isAddingInvestment || editingInvestment !== null}
        onOpenChange={(open) => {
          if (!open) {
            setIsAddingInvestment(false)
            setEditingInvestment(null)
            resetInvestmentForm()
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingInvestment ? "Edit Investment" : "Add Investment"}</DialogTitle>
            <DialogDescription>
              {editingInvestment
                ? "Update an existing investment in this profile."
                : "Add a new investment to the selected profile."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleInvestmentSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="investment-name">Name</Label>
              <Input
                id="investment-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="e.g. Amazon"
                required
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Type</Label>
                <Select
                  value={type}
                  onValueChange={(value) =>
                    setType(value as "stock" | "etf" | "mutual_fund" | "crypto" | "bond" | "other")
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="stock">Stock</SelectItem>
                    <SelectItem value="etf">ETF</SelectItem>
                    <SelectItem value="mutual_fund">Mutual Fund</SelectItem>
                    <SelectItem value="crypto">Crypto</SelectItem>
                    <SelectItem value="bond">Bond</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="investment-ticker">Ticker</Label>
                <Input
                  id="investment-ticker"
                  value={ticker}
                  onChange={(event) => setTicker(event.target.value)}
                  placeholder="e.g. AMZN"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="investment-shares">Shares</Label>
                <Input
                  id="investment-shares"
                  value={shares}
                  onChange={(event) => setShares(event.target.value)}
                  inputMode="decimal"
                  placeholder="e.g. 10"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="investment-costBasis">Cost Basis</Label>
                <Input
                  id="investment-costBasis"
                  value={costBasis}
                  onChange={(event) => setCostBasis(event.target.value)}
                  inputMode="decimal"
                  placeholder="e.g. 1500"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="investment-currentValue">Current Value</Label>
                <Input
                  id="investment-currentValue"
                  value={currentValue}
                  onChange={(event) => setCurrentValue(event.target.value)}
                  inputMode="decimal"
                  placeholder="e.g. 1600"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="investment-purchaseDate">Purchase Date</Label>
                <Input
                  id="investment-purchaseDate"
                  type="date"
                  value={purchaseDate}
                  onChange={(event) => setPurchaseDate(event.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="investment-notes">Notes</Label>
                <Input
                  id="investment-notes"
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder="Optional"
                />
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsAddingInvestment(false)
                  setEditingInvestment(null)
                  resetInvestmentForm()
                }}
              >
                Cancel
              </Button>
              <Button type="submit">{editingInvestment ? "Save" : "Add"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={tagManagerInvestmentId !== null}
        onOpenChange={(open) => {
          if (!open) {
            closeTagManager()
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Manage Tags{tagManagementInvestment?.name ? `: ${tagManagementInvestment.name}` : ""}
            </DialogTitle>
            <DialogDescription>Select existing tags or create a new one.</DialogDescription>
          </DialogHeader>

          <div className="space-y-5">
            <div className="space-y-2">
              <Label>Selected</Label>
              {tagManagerSelection.length === 0 ? (
                <div className="text-sm text-muted-foreground">No tags selected.</div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {tagManagerSelection
                    .map((tagId) => availableTags.find((t) => t.id === tagId))
                    .filter((tag): tag is Tag => Boolean(tag))
                    .map((tag) => (
                      <Badge
                        key={tag.id}
                        variant="outline"
                        className="text-xs"
                        style={{ borderColor: tag.color, color: tag.color }}
                      >
                        {tag.name}
                      </Badge>
                    ))}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label>Available tags</Label>
              {availableTags.length === 0 ? (
                <div className="text-sm text-muted-foreground">No tags yet. Create one below.</div>
              ) : (
                <div className="grid gap-2 sm:grid-cols-2">
                  {availableTags.map((tag) => {
                    const checked = tagManagerSelection.includes(tag.id)
                    return (
                      <button
                        key={tag.id}
                        type="button"
                        onClick={() => toggleTagSelection(tag.id)}
                        className={cn(
                          "flex items-center gap-3 rounded-lg border px-3 py-2 text-left transition",
                          checked ? "border-primary/50 bg-primary/10" : "border-border/50 hover:bg-muted/50",
                        )}
                      >
                        <Checkbox checked={checked} onCheckedChange={() => toggleTagSelection(tag.id)} />
                        <span className="flex h-2.5 w-2.5 rounded-full" style={{ backgroundColor: tag.color }} />
                        <span className="text-sm font-medium">{tag.name}</span>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label>Create a tag</Label>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_120px_110px]">
                <Input
                  value={newTagName}
                  onChange={(event) => setNewTagName(event.target.value)}
                  placeholder="e.g. Retirement"
                />
                <Input type="color" value={newTagColor} onChange={(event) => setNewTagColor(event.target.value)} />
                <Button type="button" variant="outline" onClick={handleAddCustomTag}>
                  Add Tag
                </Button>
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={closeTagManager}>
                Cancel
              </Button>
              <Button type="button" onClick={saveTagsForInvestment}>
                Save
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
