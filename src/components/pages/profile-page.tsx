"use client"

import { Badge } from "@/components/ui/badge"

import type React from "react"

import { useRef, useState, useEffect, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import type { LucideIcon } from "lucide-react"
import {
  User,
  Mail,
  Phone,
  Lock,
  Camera,
  CreditCard,
  Bell,
  Eye,
  Shield,
  Wallet2,
  Star,
  Plus,
  EyeOff,
  ShieldCheck,
  Download,
  Trash2,
  LogOut,
  Smartphone,
  Globe,
  Laptop,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { toast } from "@/components/ui/use-toast"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useAuth } from "@/hooks/use-auth"
import { useWalletModal } from "@solana/wallet-adapter-react-ui"
import { useConnection, useWallet } from "@solana/wallet-adapter-react"
import { PublicKey, SystemProgram, Transaction } from "@solana/web3.js"

type Preferences = {
  darkMode: boolean
  emailNotifications: boolean
  pushNotifications: boolean
  weeklyReports: boolean
  monthlyReports: boolean
}

type PrivacySettings = {
  shareInsights: boolean
  loginAlerts: boolean
  sessionTimeout: boolean
  anonymizeAnalytics: boolean
}

type ProfileUser = {
  name: string
  email: string
  phone: string
  avatar?: string
  preferences: Preferences
}

type PaymentMethod = {
  id: string
  brand: string
  type: string
  last4: string
  expires: string
  holder: string
  default: boolean
}

type Session = {
  id: string
  device: string
  location: string
  ip: string
  lastActive: string
  current: boolean
}

type Integration = {
  id: string
  name: string
  scope: string
  added: string
  status: string
}

type PrivacyLogItem = {
  id: string
  action: string
  date: string
  status: string
}

const defaultPreferences: Preferences = {
  darkMode: false,
  emailNotifications: false,
  pushNotifications: false,
  weeklyReports: false,
  monthlyReports: false,
}

const defaultPrivacySettings: PrivacySettings = {
  shareInsights: true,
  loginAlerts: true,
  sessionTimeout: true,
  anonymizeAnalytics: false,
}

function ProfileContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const tab = searchParams.get("tab") || "personal"
  const { user: authUser, updateUser, getWalletAuthHeaders, ensureWalletAuth } = useAuth()
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const { setVisible } = useWalletModal()
  const { connection } = useConnection()
  const { publicKey, sendTransaction } = useWallet()

  const buildInitialProfile = (): ProfileUser => ({
    name: authUser?.name ?? "",
    email: authUser?.email ?? "",
    phone: authUser?.phone ?? "",
    avatar: authUser?.avatar ?? "",
    preferences: { ...defaultPreferences },
  })

  const [user, setUser] = useState<ProfileUser>(buildInitialProfile)
  const [isLoading, setIsLoading] = useState(false)

  // Form state
  const [name, setName] = useState(user.name)
  const [email, setEmail] = useState(user.email)
  const [phone, setPhone] = useState(user.phone)
  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [preferences, setPreferences] = useState<Preferences>(user.preferences)
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([])
  const [newPayment, setNewPayment] = useState({
    holder: user.name,
    number: "",
    expiry: "",
    cvc: "",
    type: "credit",
  })
  const [privacySettings, setPrivacySettings] = useState(defaultPrivacySettings)
  const [sessions, setSessions] = useState<Session[]>([])
  const [integrations, setIntegrations] = useState<Integration[]>([])
  const [privacyLog, setPrivacyLog] = useState<PrivacyLogItem[]>([])
  const [isPurchasingPro, setIsPurchasingPro] = useState(false)

  const PLAN_TIERS = ["Free", "Family", "Corporate", "TinTin"] as const
  const planName = authUser?.plan ?? "Free"
  const planLower = planName.toLowerCase()
  const resolvedTierIndex = planLower.includes("tintin") || planLower.includes("pro")
    ? 3
    : planLower.includes("corporate")
      ? 2
      : planLower.includes("family")
        ? 1
        : 0
  const currentTierLabel = PLAN_TIERS[resolvedTierIndex]
  const nextTierLabel = PLAN_TIERS[resolvedTierIndex + 1]
  const planSubtitleMap: Record<(typeof PLAN_TIERS)[number], string> = {
    Free: "You are currently on the free plan with limited features.",
    Family: "Family plan unlocked for shared budgets, members, and smart household workflows.",
    Corporate: "Corporate automation active with team collaboration and analytics.",
    TinTin: "TinTin concierge tier with premium automations, reporting, and dedicated support.",
  }
  const planSubtitle = planSubtitleMap[currentTierLabel]
  const tierBadgeText = nextTierLabel
    ? `${currentTierLabel} → Upgrade to ${nextTierLabel}`
    : `${currentTierLabel} • Top tier`
  const isTopTier = resolvedTierIndex === PLAN_TIERS.length - 1
  const isProPlan = planLower.includes("pro") || currentTierLabel === "TinTin"

  const handleUpgradeToPro = async () => {
    if (isPurchasingPro) return
    if (isProPlan) {
      toast({
        title: "Pro active",
        description: "Your membership is already active.",
      })
      return
    }

    setIsPurchasingPro(true)
    try {
      if (!publicKey) {
        setVisible(true)
        return
      }

      await ensureWalletAuth()
      const walletHeaders = await getWalletAuthHeaders()

      const configRes = await fetch("/api/billing/pro/config")
      const configJson = (await configRes.json()) as
        | { success: true; data: { treasuryAddress: string; priceLamports: number } }
        | { success?: false; error?: string }

      if (!configRes.ok || !configJson || configJson.success !== true) {
        toast({
          title: "Pro upgrade unavailable",
          description: "Billing is not configured on this environment.",
        })
        return
      }

      const treasury = new PublicKey(configJson.data.treasuryAddress)
      const lamports = Math.floor(Number(configJson.data.priceLamports))
      if (!Number.isFinite(lamports) || lamports <= 0) {
        toast({
          title: "Pro upgrade unavailable",
          description: "Billing is misconfigured.",
        })
        return
      }

      const tx = new Transaction().add(
        SystemProgram.transfer({
          fromPubkey: publicKey,
          toPubkey: treasury,
          lamports,
        }),
      )

      tx.feePayer = publicKey
      const { blockhash } = await connection.getLatestBlockhash("confirmed")
      tx.recentBlockhash = blockhash

      const signature = await sendTransaction(tx, connection)

      toast({
        title: "Payment submitted",
        description: "Confirming on-chain payment…",
      })

      const res = await fetch("/api/billing/pro/confirm", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...walletHeaders,
        },
        body: JSON.stringify({
          signature,
          walletAddress: publicKey.toBase58(),
        }),
      })

      const json = (await res.json()) as { success?: boolean; error?: string }
      if (!res.ok || !json.success) {
        toast({
          variant: "destructive",
          title: "Payment not confirmed",
          description: json.error || "Could not verify payment.",
        })
        return
      }

      updateUser({ plan: "Pro" })
      toast({
        title: "Pro activated",
        description: "Your account has been upgraded to Pro.",
      })
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Payment failed",
        description: error instanceof Error ? error.message : "Unknown error",
      })
    } finally {
      setIsPurchasingPro(false)
    }
  }

  const handleUpgradeClick = () => {
    if (!nextTierLabel) {
      handleUpgradeToPro()
      return
    }

    if (nextTierLabel === "TinTin") {
      void handleUpgradeToPro()
      return
    }

    router.push(`/pricing?plan=${nextTierLabel.toLowerCase()}`)
  }

  useEffect(() => {
    if (!authUser) {
      return
    }
    setUser((prev) => ({
      ...prev,
      name: authUser.name ?? prev.name,
      email: authUser.email ?? prev.email,
      phone: authUser.phone ?? prev.phone,
      avatar: authUser.avatar ?? prev.avatar,
    }))
    setName(authUser.name ?? "")
    setEmail(authUser.email ?? "")
    setPhone(authUser.phone ?? "")
  }, [authUser])

  const handleAvatarFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith("image/")) {
      toast({
        variant: "destructive",
        title: "Invalid file",
        description: "Please select an image file.",
      })
      event.target.value = ""
      return
    }

    const MAX_AVATAR_BYTES = 5 * 1024 * 1024
    if (file.size > MAX_AVATAR_BYTES) {
      toast({
        variant: "destructive",
        title: "File too large",
        description: "Please choose an image under 5MB.",
      })
      event.target.value = ""
      return
    }

    const previousAvatar = user.avatar
    let previewUrl: string | null = null

    try {
      setIsLoading(true)

      if (typeof window !== "undefined") {
        previewUrl = URL.createObjectURL(file)
        setUser((prev) => ({
          ...prev,
          avatar: previewUrl ?? prev.avatar,
        }))
      }

      const formData = new FormData()
      formData.append("avatar", file)

      let walletHeaders: Record<string, string> = {}
      try {
        walletHeaders = await getWalletAuthHeaders()
      } catch (error) {
        console.warn("Wallet auth failed, trying without auth:", error)
        // Add wallet address if available from auth user
        if (authUser?.walletAddress) {
          formData.append("walletAddress", authUser.walletAddress)
        }
      }

      const response = await fetch("/api/profile/avatar", {
        method: "POST",
        headers: walletHeaders,
        body: formData,
      })

      const result = (await response.json()) as { success?: boolean; avatarUrl?: string; error?: string }
      if (!response.ok || !result.success || !result.avatarUrl) {
        throw new Error(result.error || "Failed to upload avatar")
      }

      setUser((prev) => ({
        ...prev,
        avatar: result.avatarUrl,
      }))
      updateUser({ avatar: result.avatarUrl })

      toast({
        title: "Profile photo updated",
        description: "Your profile photo has been saved.",
      })
    } catch (error) {
      setUser((prev) => ({
        ...prev,
        avatar: previousAvatar,
      }))
      toast({
        variant: "destructive",
        title: "Upload failed",
        description:
          error instanceof Error ? error.message : "Could not update your profile photo. Please try again.",
      })
    } finally {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
      }
      event.target.value = ""
      setIsLoading(false)
    }
  }

  const profileNavItems: { value: string; label: string; icon: LucideIcon }[] = [
    { value: "personal", label: "Personal Info", icon: User },
    { value: "security", label: "Security", icon: Shield },
    { value: "payment", label: "Payment", icon: CreditCard },
    { value: "notifications", label: "Notifications", icon: Bell },
    { value: "privacy", label: "Privacy", icon: Eye },
    { value: "billing", label: "Billing", icon: Wallet2 },
  ]

  // Handle tab change
  const handleTabChange = (value: string) => {
    router.push(`/profile?tab=${value}`)
  }

  // Handle profile update
  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isLoading) return

    setIsLoading(true)
    try {
      let walletHeaders: Record<string, string> = {}
      try {
        walletHeaders = await getWalletAuthHeaders()
      } catch {
        walletHeaders = {}
      }

      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...walletHeaders,
        },
        body: JSON.stringify({
          name,
          email,
          phone,
        }),
      })

      const json = (await response.json()) as { success?: boolean; error?: string }
      if (!response.ok || !json.success) {
        throw new Error(json.error || "Failed to update profile")
      }

      setUser((prev) => ({
        ...prev,
        name,
        email,
        phone,
      }))
      updateUser({ name, email, phone })

      toast({
        title: "Profile updated",
        description: "Your profile information has been updated successfully",
      })
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Update failed",
        description: error instanceof Error ? error.message : "Could not update your profile",
      })
    } finally {
      setIsLoading(false)
    }
  }

  // Handle password update
  const handlePasswordUpdate = (e: React.FormEvent) => {
    e.preventDefault()

    if (newPassword !== confirmPassword) {
      toast({
        variant: "destructive",
        title: "Passwords don't match",
        description: "New password and confirmation password must match",
      })
      return
    }

    setIsLoading(true)

    // Simulate API call
    setTimeout(() => {
      setCurrentPassword("")
      setNewPassword("")
      setConfirmPassword("")

      setIsLoading(false)
      toast({
        title: "Password updated",
        description: "Your password has been updated successfully",
      })
    }, 1000)
  }

  // Handle preferences update
  const handlePreferencesUpdate = (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    // Simulate API call
    setTimeout(() => {
      setUser({
        ...user,
        preferences,
      })

      setIsLoading(false)
      toast({
        title: "Preferences updated",
        description: "Your preferences have been updated successfully",
      })
    }, 1000)
  }

  // Handle preference toggle
  const handlePreferenceToggle = (key: keyof typeof preferences) => {
    setPreferences((prev) => ({
      ...prev,
      [key]: !prev[key],
    }))
  }

  const handlePrivacyToggle = (key: keyof typeof privacySettings) => {
    setPrivacySettings((prev) => ({
      ...prev,
      [key]: !prev[key],
    }))
  }

  const handleExportData = () => {
    toast({
      title: "Export requested",
      description: "We’re preparing a secure download link and will email it to you.",
    })
  }

  const handleDeleteAccount = () => {
    toast({
      variant: "destructive",
      title: "Account deletion requested",
      description: "Our support team will reach out within 24 hours to confirm.",
    })
  }

  const handleSignOutOtherSessions = () => {
    setSessions((prevSessions) => prevSessions.filter((session) => session.current))
    toast({
      title: "Signed out of other devices",
      description: "All other sessions were revoked successfully.",
    })
  }

  const handleRevokeIntegration = (id: string) => {
    setIntegrations((prevIntegrations) => prevIntegrations.filter((integration) => integration.id !== id))
    toast({
      title: "Integration revoked",
      description: "The third-party app no longer has access to your TinTin data.",
    })
  }

  const handleSetDefaultMethod = (id: string) => {
    setPaymentMethods((prev) => prev.map((method) => ({ ...method, default: method.id === id })))
    toast({
      title: "Payment method updated",
      description: "Default payment method changed successfully",
    })
  }

  const handleRemoveMethod = (id: string) => {
    setPaymentMethods((prev) => prev.filter((method) => method.id !== id))
    toast({
      title: "Payment method removed",
      description: "The payment method was removed from your account",
    })
  }

  const handleAddPaymentMethod = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newPayment.number || !newPayment.expiry || !newPayment.cvc) {
      toast({
        variant: "destructive",
        title: "Missing details",
        description: "Please fill all required card fields",
      })
      return
    }

    const last4 = newPayment.number.slice(-4)
    setPaymentMethods((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        brand: newPayment.type === "bank" ? "Bank" : "Visa",
        type: newPayment.type === "bank" ? "Bank" : "Credit",
        last4,
        expires: newPayment.expiry,
        holder: newPayment.holder,
        default: false,
      },
    ])

    setNewPayment({
      holder: user.name,
      number: "",
      expiry: "",
      cvc: "",
      type: newPayment.type,
    })

    toast({
      title: "Payment method added",
      description: `•••• ${last4} is now available for payments`,
    })
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] overflow-x-hidden pb-8">
      <div className="flex flex-col gap-3 md:flex-row md:gap-4">
        <Card className="w-full md:w-64 h-fit overflow-hidden m-4 md:ml-4 md:mr-1 md:my-6">
          <CardContent className="p-6 h-full flex flex-col">
            <div className="flex flex-col items-center space-y-4">
              <div className="relative">
                <Avatar className="w-20 h-20">
                  <AvatarImage src={user.avatar} alt="Profile" />
                  <AvatarFallback className="text-xl bg-gradient-to-br from-primary to-primary/80 text-primary-foreground font-semibold">
                    {user.name
                      .split(" ")
                      .map((part: string) => part[0])
                      .join("")}
                  </AvatarFallback>
                </Avatar>
                <Button
                  size="icon"
                  className="absolute bottom-0 right-0 h-8 w-8 rounded-full border border-white/50 bg-white/10 backdrop-blur-md shadow-inner text-white"
                  variant="ghost"
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Camera className="h-4 w-4" strokeWidth={2} />
                </Button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleAvatarFileChange}
                />
              </div>
              <div className="text-center">
                <h3 className="font-medium text-base">{user.name}</h3>
                <p className="text-xs text-muted-foreground">{user.email}</p>
              </div>
            </div>
            <div className="w-full pt-6 flex-1 overflow-auto no-scrollbar">
              <nav className="flex flex-col space-y-1 w-full">
                {profileNavItems.map(({ value, label, icon: IconComponent }) => {
                  const isActive = tab === value
                  return (
                    <Button
                      key={value}
                      variant="ghost"
                      className={cn(
                        "justify-start gap-3 rounded-2xl border transition-colors shadow-none",
                        isActive
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-muted text-muted-foreground border-border/60 hover:bg-muted/90 hover:text-foreground",
                      )}
                      onClick={() => handleTabChange(value)}
                    >
                      <IconComponent
                        className={cn(
                          "h-4 w-4 transition-colors",
                          isActive ? "text-primary-foreground" : "text-foreground/70",
                        )}
                        strokeWidth={isActive ? 2.2 : 1.8}
                        aria-hidden="true"
                      />
                      {label}
                    </Button>
                  )
                })}
              </nav>
            </div>
          </CardContent>
        </Card>

        <div className="flex-1 overflow-y-auto no-scrollbar">
          <div className="m-4 md:ml-1 md:mr-4 md:my-6 h-fit">
            <div className="mb-4 rounded-3xl border border-border/60 bg-gradient-to-br from-primary/10 via-primary/5 to-background/80 p-4 sm:p-5 shadow-inner">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="min-w-0 space-y-2">
                  <p className="text-sm font-semibold text-primary">Seamless everywhere</p>
                  <h3 className="text-xl font-semibold leading-snug">Try our mobile & desktop experiences</h3>
                  <p className="text-sm text-muted-foreground">
                    Stay synced across iOS, Android, macOS, and Windows with secure biometric sign-in and offline-ready data.
                  </p>
                </div>
                <div className="flex flex-row flex-wrap items-center gap-2 sm:flex-nowrap md:justify-end">
                  <Button
                    asChild
                    size="lg"
                    className="gap-2 border border-primary/40 bg-primary text-primary-foreground shadow-[0_12px_32px_-18px_rgba(0,0,0,0.8)] transition-colors hover:bg-primary/90"
                  >
                    <Link href="/apps/mobile">
                      <Smartphone className="h-4 w-4" /> Mobile
                    </Link>
                  </Button>
                  <Button
                    asChild
                    size="lg"
                    variant="outline"
                    className="gap-2 border-border/60 bg-background/60 text-foreground hover:bg-primary/10 hover:text-foreground"
                  >
                    <Link href="/apps/desktop">
                      <Laptop className="h-4 w-4" /> Desktop
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
            <Card className="w-full md:min-w-[640px] overflow-hidden rounded-2xl border border-border/60 bg-card/90 shadow-inner">
              {tab === "personal" && (
                <div className="border border-border/50 bg-card/80 backdrop-blur-sm shadow-lg rounded-xl">
                  <CardHeader>
                    <CardTitle>Personal Information</CardTitle>
                    <CardDescription>Update your personal information</CardDescription>
                  </CardHeader>
                  <CardContent className="flex-1 overflow-auto no-scrollbar">
                    <form onSubmit={handleProfileUpdate} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="name">Full Name</Label>
                        <div className="relative">
                          <User
                            className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/80"
                            stroke="none"
                            fill="currentColor"
                            aria-hidden="true"
                          />
                          <Input
                            id="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="pl-10"
                            placeholder="Enter your full name"
                            required
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="email">Email Address</Label>
                        <div className="relative">
                          <Mail
                            className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/80"
                            stroke="none"
                            fill="currentColor"
                            aria-hidden="true"
                          />
                          <Input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="pl-10"
                            placeholder="name@example.com"
                            required
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="phone">Phone Number</Label>
                        <div className="relative">
                          <Phone
                            className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/80"
                            stroke="none"
                            fill="currentColor"
                            aria-hidden="true"
                          />
                          <Input
                            id="phone"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            className="pl-10"
                            placeholder="Add a phone number"
                          />
                        </div>
                      </div>

                      <Button type="submit" className="w-full" disabled={isLoading}>
                        {isLoading ? "Saving..." : "Save Changes"}
                      </Button>
                    </form>
                  </CardContent>
                </div>
              )}

              {tab === "payment" && (
                <div className="flex flex-col">
                  <CardHeader>
                    <CardTitle>Payment</CardTitle>
                    <CardDescription>Manage how you pay for TinTin services</CardDescription>
                  </CardHeader>
                  <CardContent className="flex-1 overflow-auto no-scrollbar space-y-6">
                    <div className="grid gap-6 lg:grid-cols-2">
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="text-sm font-medium text-muted-foreground">Saved methods</h3>
                            <p className="text-xs text-muted-foreground/80">
                              {paymentMethods.length} payment method{paymentMethods.length === 1 ? "" : "s"}
                            </p>
                          </div>
                          <Button variant="outline" size="sm" onClick={() => handleTabChange("billing")}>
                            Billing settings
                          </Button>
                        </div>

                        <div className="space-y-3">
                          {paymentMethods.map((method) => (
                            <div
                              key={method.id}
                              className={cn(
                                "rounded-2xl border border-border/50 p-4 shadow-sm transition-colors",
                                method.default ? "bg-primary/5 border-primary/40" : "bg-card/70",
                              )}
                            >
                              <div className="flex items-start justify-between gap-3">
                                <div>
                                  <p className="text-sm font-semibold text-foreground">
                                    {method.brand} •••• {method.last4}
                                  </p>
                                  <p className="text-xs text-muted-foreground">
                                    {method.type} · {method.holder}
                                  </p>
                                  <p className="text-xs text-muted-foreground mt-1">
                                    Expires {method.expires === "—" ? "N/A" : method.expires}
                                  </p>
                                </div>
                                <div className="flex flex-col items-end gap-2">
                                  {method.default ? (
                                    <Badge variant="success" className="gap-1">
                                      <Star className="h-3.5 w-3.5" />
                                      Default
                                    </Badge>
                                  ) : (
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      className="h-8"
                                      onClick={() => handleSetDefaultMethod(method.id)}
                                    >
                                      Set default
                                    </Button>
                                  )}
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    className="h-8 text-destructive"
                                    onClick={() => handleRemoveMethod(method.id)}
                                  >
                                    Remove
                                  </Button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="rounded-2xl border border-border/60 bg-card/80 p-4">
                        <div className="flex items-center gap-2">
                          <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                            <Plus className="h-5 w-5" />
                          </div>
                          <div>
                            <h3 className="font-medium">Add new method</h3>
                            <p className="text-xs text-muted-foreground">Store a card or bank account for faster checkout.</p>
                          </div>
                        </div>
                        <form className="mt-4 space-y-3" onSubmit={handleAddPaymentMethod}>
                          <div className="space-y-2">
                            <Label htmlFor="card-holder">Cardholder Name</Label>
                            <Input
                              id="card-holder"
                              value={newPayment.holder}
                              onChange={(e) => setNewPayment((prev) => ({ ...prev, holder: e.target.value }))}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="card-number">Card Number</Label>
                            <Input
                              id="card-number"
                              value={newPayment.number}
                              onChange={(e) => setNewPayment((prev) => ({ ...prev, number: e.target.value }))}
                              placeholder="4242 4242 4242 4242"
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-2">
                              <Label htmlFor="expiry">Expiry</Label>
                              <Input
                                id="expiry"
                                value={newPayment.expiry}
                                onChange={(e) => setNewPayment((prev) => ({ ...prev, expiry: e.target.value }))}
                                placeholder="MM/YY"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="cvc">CVC</Label>
                              <Input
                                id="cvc"
                                value={newPayment.cvc}
                                onChange={(e) => setNewPayment((prev) => ({ ...prev, cvc: e.target.value }))}
                                placeholder="123"
                              />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="payment-type">Method Type</Label>
                            <select
                              id="payment-type"
                              value={newPayment.type}
                              onChange={(e) =>
                                setNewPayment((prev) => ({ ...prev, type: e.target.value as "credit" | "bank" }))
                              }
                              className="w-full rounded-lg border border-border bg-background/80 px-3 py-2 text-sm"
                            >
                              <option value="credit">Credit / Debit Card</option>
                              <option value="bank">Bank Account</option>
                            </select>
                          </div>
                          <Button type="submit" className="w-full">
                            Save Payment Method
                          </Button>
                        </form>
                      </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="rounded-2xl border border-border/60 p-4 bg-background/70">
                        <h4 className="text-sm font-semibold mb-2">Autopay</h4>
                        <p className="text-sm text-muted-foreground">
                          Upcoming invoice will automatically use your default payment method on the due date.
                        </p>
                      </div>
                      <div className="rounded-2xl border border-border/60 p-4 bg-background/70">
                        <h4 className="text-sm font-semibold mb-2">Security tips</h4>
                        <p className="text-sm text-muted-foreground">
                          We tokenize your payment details and never store raw card numbers or bank credentials.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </div>
              )}

              {tab === "security" && (
                <div className="flex flex-col">
                  <CardHeader>
                    <CardTitle>Change Password</CardTitle>
                    <CardDescription>Update your password to keep your account secure</CardDescription>
                  </CardHeader>
                  <CardContent className="flex-1 overflow-auto no-scrollbar">
                    <form onSubmit={handlePasswordUpdate} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="current-password">Current Password</Label>
                        <div className="relative">
                          <Lock
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground/80 h-4 w-4"
                            stroke="none"
                            fill="currentColor"
                            aria-hidden="true"
                          />
                          <Input
                            id="current-password"
                            type="password"
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                            className="pl-10"
                            required
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="new-password">New Password</Label>
                        <div className="relative">
                          <Lock
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground/80 h-4 w-4"
                            stroke="none"
                            fill="currentColor"
                            aria-hidden="true"
                          />
                          <Input
                            id="new-password"
                            type="password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            className="pl-10"
                            required
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="confirm-password">Confirm New Password</Label>
                        <div className="relative">
                          <Lock
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground/80 h-4 w-4"
                            stroke="none"
                            fill="currentColor"
                            aria-hidden="true"
                          />
                          <Input
                            id="confirm-password"
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            className="pl-10"
                            required
                          />
                        </div>
                      </div>

                      <Button type="submit" className="w-full" disabled={isLoading}>
                        {isLoading ? "Updating..." : "Update Password"}
                      </Button>
                    </form>
                  </CardContent>
                </div>
              )}

              {tab === "notifications" && (
                <div className="flex flex-col">
                  <CardHeader>
                    <CardTitle>Notification Preferences</CardTitle>
                    <CardDescription>Customize your notification settings</CardDescription>
                  </CardHeader>
                  <CardContent className="flex-1 overflow-auto no-scrollbar">
                    <form onSubmit={handlePreferencesUpdate} className="space-y-6">
                      <div>
                        <h3 className="text-sm font-medium mb-3">Theme</h3>
                        <div className="flex items-center justify-between">
                          <Label htmlFor="dark-mode" className="flex items-center gap-2 cursor-pointer">
                            <span>Dark Mode</span>
                          </Label>
                          <Switch
                            id="dark-mode"
                            checked={preferences.darkMode}
                            onCheckedChange={() => handlePreferenceToggle("darkMode")}
                          />
                        </div>
                      </div>

                      <div>
                        <h3 className="text-sm font-medium mb-3">Notifications</h3>
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <Label htmlFor="email-notifications" className="flex items-center gap-2 cursor-pointer">
                              <span>Email Notifications</span>
                            </Label>
                            <Switch
                              id="email-notifications"
                              checked={preferences.emailNotifications}
                              onCheckedChange={() => handlePreferenceToggle("emailNotifications")}
                            />
                          </div>
                          <div className="flex items-center justify-between">
                            <Label htmlFor="push-notifications" className="flex items-center gap-2 cursor-pointer">
                              <span>Push Notifications</span>
                            </Label>
                            <Switch
                              id="push-notifications"
                              checked={preferences.pushNotifications}
                              onCheckedChange={() => handlePreferenceToggle("pushNotifications")}
                            />
                          </div>
                        </div>
                      </div>

                      <div>
                        <h3 className="text-sm font-medium mb-3">Reports</h3>
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <Label htmlFor="weekly-reports" className="flex items-center gap-2 cursor-pointer">
                              <span>Weekly Reports</span>
                            </Label>
                            <Switch
                              id="weekly-reports"
                              checked={preferences.weeklyReports}
                              onCheckedChange={() => handlePreferenceToggle("weeklyReports")}
                            />
                          </div>
                          <div className="flex items-center justify-between">
                            <Label htmlFor="monthly-reports" className="flex items-center gap-2 cursor-pointer">
                              <span>Monthly Reports</span>
                            </Label>
                            <Switch
                              id="monthly-reports"
                              checked={preferences.monthlyReports}
                              onCheckedChange={() => handlePreferenceToggle("monthlyReports")}
                            />
                          </div>
                        </div>
                      </div>

                      <Button type="submit" className="w-full" disabled={isLoading}>
                        {isLoading ? "Saving..." : "Save Preferences"}
                      </Button>
                    </form>
                  </CardContent>
                </div>
              )}

              {tab === "privacy" && (
                <div className="flex flex-col">
                  <CardHeader>
                    <CardTitle>Privacy & Data Controls</CardTitle>
                    <CardDescription>Control how TinTin stores, shares, and protects your data</CardDescription>
                  </CardHeader>
                  <CardContent className="flex-1 overflow-auto no-scrollbar space-y-6">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="rounded-2xl border border-border/60 bg-card/80 p-4 space-y-4">
                        <div className="flex items-center gap-3">
                          <ShieldCheck className="h-5 w-5 text-primary" />
                          <div>
                            <h3 className="font-medium">Data safeguards</h3>
                            <p className="text-xs text-muted-foreground">Manage analytics and alert preferences</p>
                          </div>
                        </div>
                        <div className="space-y-3">
                          <div className="flex items-center justify-between gap-4">
                            <div>
                              <p className="text-sm font-medium">Share anonymized insights</p>
                              <p className="text-xs text-muted-foreground">
                                Helps improve budgeting benchmarks without exposing personal data.
                              </p>
                            </div>
                            <Switch
                              checked={privacySettings.shareInsights}
                              onCheckedChange={() => handlePrivacyToggle("shareInsights")}
                            />
                          </div>
                          <div className="flex items-center justify-between gap-4">
                            <div>
                              <p className="text-sm font-medium">Login alerts</p>
                              <p className="text-xs text-muted-foreground">Receive a push when a new device signs in.</p>
                            </div>
                            <Switch checked={privacySettings.loginAlerts} onCheckedChange={() => handlePrivacyToggle("loginAlerts")} />
                          </div>
                          <div className="flex items-center justify-between gap-4">
                            <div>
                              <p className="text-sm font-medium">Auto session timeout</p>
                              <p className="text-xs text-muted-foreground">Lock the dashboard after 10 minutes of idle time.</p>
                            </div>
                            <Switch
                              checked={privacySettings.sessionTimeout}
                              onCheckedChange={() => handlePrivacyToggle("sessionTimeout")}
                            />
                          </div>
                          <div className="flex items-center justify-between gap-4">
                            <div>
                              <p className="text-sm font-medium">Anonymize analytics</p>
                              <p className="text-xs text-muted-foreground">Mask account IDs in product analytics tooling.</p>
                            </div>
                            <Switch
                              checked={privacySettings.anonymizeAnalytics}
                              onCheckedChange={() => handlePrivacyToggle("anonymizeAnalytics")}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="rounded-2xl border border-border/60 bg-card/80 p-4 space-y-4">
                        <div className="flex items-center gap-3">
                          <EyeOff className="h-5 w-5 text-primary" />
                          <div>
                            <h3 className="font-medium">Data management</h3>
                            <p className="text-xs text-muted-foreground">Export or remove personal information</p>
                          </div>
                        </div>
                        <div className="space-y-3">
                          <div className="rounded-xl border border-border/50 p-3 flex items-center justify-between gap-3">
                            <div>
                              <p className="text-sm font-medium">Export account snapshot</p>
                              <p className="text-xs text-muted-foreground">CSV with transactions, budgets, and goals.</p>
                            </div>
                            <Button size="sm" className="gap-1" onClick={handleExportData}>
                              <Download className="h-4 w-4" />
                              Export
                            </Button>
                          </div>
                          <div className="rounded-xl border border-border/50 p-3 flex items-start justify-between gap-3">
                            <div>
                              <p className="text-sm font-medium text-destructive">Request account deletion</p>
                              <p className="text-xs text-muted-foreground">
                                Deletes all data within 30 days after manual confirmation.
                              </p>
                            </div>
                            <Button size="sm" variant="destructive" className="gap-1" onClick={handleDeleteAccount}>
                              <Trash2 className="h-4 w-4" />
                              Request
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-border/60 bg-background/70 p-4 space-y-4">
                      <div className="flex flex-wrap items-center gap-3 justify-between">
                        <div>
                          <p className="font-medium">Active sessions</p>
                          <p className="text-xs text-muted-foreground">Devices that are currently signed in</p>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          className="gap-1"
                          onClick={handleSignOutOtherSessions}
                          disabled={sessions.length === 0}
                        >
                          <LogOut className="h-4 w-4" />
                          Sign out others
                        </Button>
                      </div>
                      <div className="space-y-2">
                        {sessions.length === 0 && (
                          <div className="rounded-xl border border-dashed border-border/50 p-4 text-center text-sm text-muted-foreground">
                            No additional sessions are active.
                          </div>
                        )}
                        {sessions.map((session) => (
                          <div
                            key={session.id}
                            className={cn(
                              "flex flex-col gap-1 rounded-xl border border-border/50 bg-card/70 p-3 sm:flex-row sm:items-center sm:justify-between",
                              session.current && "border-primary/40",
                            )}
                          >
                            <div className="flex items-center gap-3">
                              <Smartphone className="h-4 w-4 text-muted-foreground" />
                              <div>
                                <p className="text-sm font-medium">{session.device}</p>
                                <p className="text-xs text-muted-foreground">
                                  {session.location} · {session.ip}
                                </p>
                              </div>
                            </div>
                            <div className="text-xs text-muted-foreground text-right">
                              <p>{session.lastActive}</p>
                              {session.current && <span className="font-medium text-primary">Current session</span>}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="grid gap-4 lg:grid-cols-2">
                      <div className="rounded-2xl border border-border/60 bg-card/80 p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium">Connected integrations</p>
                            <p className="text-xs text-muted-foreground">
                              Apps with access to parts of your TinTin data
                            </p>
                          </div>
                        </div>
                        <div className="space-y-2">
                          {integrations.length === 0 && (
                            <p className="text-sm text-muted-foreground">No third-party integrations connected.</p>
                          )}
                          {integrations.map((integration) => (
                            <div
                              key={integration.id}
                              className="rounded-xl border border-border/50 bg-background/70 p-3 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between"
                            >
                              <div>
                                <p className="text-sm font-semibold">{integration.name}</p>
                                <p className="text-xs text-muted-foreground">{integration.scope}</p>
                                <p className="text-[11px] text-muted-foreground/80">Added {integration.added}</p>
                              </div>
                              <Button
                                size="sm"
                                variant="outline"
                                className="mt-2 sm:mt-0"
                                onClick={() => handleRevokeIntegration(integration.id)}
                              >
                                Revoke
                              </Button>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="rounded-2xl border border-border/60 bg-card/80 p-4 space-y-3">
                        <div className="flex items-center gap-2">
                          <Globe className="h-4 w-4 text-primary" />
                          <div>
                            <p className="font-medium">Privacy audit log</p>
                            <p className="text-xs text-muted-foreground">Recent actions that affected your data</p>
                          </div>
                        </div>
                        <div className="space-y-2">
                          {privacyLog.length === 0 && (
                            <p className="text-sm text-muted-foreground">No audit events recorded yet.</p>
                          )}
                          {privacyLog.map((item) => (
                            <div
                              key={item.id}
                              className="rounded-xl border border-border/50 bg-background/70 p-3 flex items-center justify-between gap-3"
                            >
                              <div>
                                <p className="text-sm font-medium">{item.action}</p>
                                <p className="text-xs text-muted-foreground">{item.date}</p>
                              </div>
                              <Badge variant="outline" className="text-[11px]">
                                {item.status}
                              </Badge>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </div>
              )}

              {tab === "billing" && (
                <div className="flex flex-col">
                  <CardHeader>
                    <CardTitle>Billing Information</CardTitle>
                    <CardDescription>Manage your subscription and billing details</CardDescription>
                  </CardHeader>
                  <CardContent className="flex-1 overflow-auto no-scrollbar space-y-6">
                    <div className="rounded-2xl border border-border/60 bg-muted/10 p-4">
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <p className="text-sm font-medium text-muted-foreground">Current Plan</p>
                          <p className="text-lg font-semibold text-foreground">{planName}</p>
                          <p className="text-xs text-muted-foreground">{planSubtitle}</p>
                        </div>
                        <Badge
                          variant="secondary"
                          className="w-fit rounded-full bg-background/60 px-4 py-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground"
                        >
                          {tierBadgeText}
                        </Badge>
                      </div>
                      <Button
                        className="mt-4 rounded-full w-full sm:w-auto"
                        variant={resolvedTierIndex >= 2 ? "outline" : "default"}
                        onClick={handleUpgradeClick}
                        disabled={isPurchasingPro}
                      >
                        {isPurchasingPro
                          ? "Upgrading…"
                          : nextTierLabel
                            ? `Upgrade to ${nextTierLabel}`
                            : "Manage membership"}
                      </Button>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <h3 className="font-medium mb-1.5">Billing Address</h3>
                        <p className="text-sm text-muted-foreground">Update the address associated with your invoices.</p>
                      </div>
                      <div className="space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="space-y-2">
                            <Label htmlFor="first-name">First Name</Label>
                            <Input id="first-name" defaultValue="John" />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="last-name">Last Name</Label>
                            <Input id="last-name" defaultValue="Doe" />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="address">Address</Label>
                          <Input id="address" defaultValue="123 Main St" />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div className="space-y-2">
                            <Label htmlFor="city">City</Label>
                            <Input id="city" defaultValue="San Francisco" />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="state">State</Label>
                            <Input id="state" defaultValue="CA" />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="zip">ZIP Code</Label>
                            <Input id="zip" defaultValue="94105" />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="country">Country</Label>
                          <Input id="country" defaultValue="United States" />
                        </div>
                      </div>
                      <Button className="rounded-full w-full sm:w-auto">Save Billing Address</Button>
                    </div>

                    <div>
                      <h3 className="font-medium mb-3">Billing History</h3>
                      <div className="rounded-xl border border-border/60 bg-background/60">
                        <div className="p-4 text-center text-muted-foreground">
                          <p>No billing history available</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </div>
              )}
          </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

export function ProfilePage() {
  return (
    <Suspense fallback={<div className="p-8 text-center">Loading profile...</div>}>
      <ProfileContent />
    </Suspense>
  )
}