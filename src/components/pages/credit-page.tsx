"use client"

import { useEffect, useMemo, useState } from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { useToast } from "@/components/ui/use-toast"
import {
  ArrowUp,
  ArrowDown,
  AlertCircle,
  CheckCircle,
  Info,
  CreditCard,
  Shield,
  TrendingUp,
  Award,
  Clock,
  RefreshCw,
} from "lucide-react"
import { useCreditStore, type CreditBureau } from "@/hooks/use-credit-store"
import { cn } from "@/lib/utils"

declare global {
  interface Window {
    Plaid?: {
      create: (options: {
        token: string
        onSuccess: (publicToken: string, metadata: unknown) => void
        onExit?: (err: unknown, metadata: unknown) => void
      }) => { open: () => void }
    }
  }
}

export function CreditPage() {
  const { scores, factors, accounts, settings, refreshCreditData } = useCreditStore()
  const [selectedBureau, setSelectedBureau] = useState<CreditBureau>("Experian")
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [linkLoading, setLinkLoading] = useState(false)
  const [linkToken, setLinkToken] = useState<string | null>(null)
  const { toast } = useToast()

  const handleBureauChange = (bureau: string) => {
    setSelectedBureau(bureau as CreditBureau)
  }

  const bureauScores = scores
    .filter((item) => item.bureau === selectedBureau)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  const latestScore = bureauScores[0]
  const previousScore = bureauScores[1]
  const hasScoreData = Boolean(latestScore)
  const currentScore = latestScore?.score ?? 0
  const scoreDifference = hasScoreData && previousScore ? currentScore - previousScore.score : 0
  const scoreChange = !hasScoreData
    ? null
    : scoreDifference === 0
      ? "unchanged"
      : scoreDifference > 0
        ? "increase"
        : "decrease"

  // Get score range and calculate percentage
  const scoreRange = { min: 300, max: 850 }
  const scorePercentage = hasScoreData
    ? ((currentScore - scoreRange.min) / (scoreRange.max - scoreRange.min)) * 100
    : 0

  // Determine score category
  const getScoreCategory = (score: number) => {
    if (score >= 800) return { label: "Exceptional", color: "text-green-600" }
    if (score >= 740) return { label: "Very Good", color: "text-green-500" }
    if (score >= 670) return { label: "Good", color: "text-yellow-500" }
    if (score >= 580) return { label: "Fair", color: "text-orange-500" }
    return { label: "Poor", color: "text-red-500" }
  }

  const scoreCategory = hasScoreData ? getScoreCategory(currentScore) : null

  const loadPlaidScript = async () => {
    if (window.Plaid) return
    await new Promise((resolve, reject) => {
      const script = document.createElement("script")
      script.src = "https://cdn.plaid.com/link/v2/stable/link-initialize.js"
      script.async = true
      script.onload = () => resolve(true)
      script.onerror = () => reject(new Error("Failed to load Plaid"))
      document.body.appendChild(script)
    })
  }

  const fetchLinkToken = async () => {
    setLinkLoading(true)
    try {
      const res = await fetch("/api/plaid/create-link-token", { method: "POST" })
      if (!res.ok) throw new Error("Unable to create link token")
      const data = await res.json()
      setLinkToken(data.link_token)
      return data.link_token as string
    } catch (error) {
      toast({ title: "Plaid unavailable", description: "Could not start connection.", variant: "destructive" })
      return null
    } finally {
      setLinkLoading(false)
    }
  }

  const openPlaidLink = async () => {
    const token = linkToken ?? (await fetchLinkToken())
    if (!token) return
    try {
      await loadPlaidScript()
      if (!window.Plaid) throw new Error("Plaid not loaded")
      const handler = window.Plaid.create({
        token,
        onSuccess: async (publicToken) => {
          try {
            const exchange = await fetch("/api/plaid/exchange-public-token", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ public_token: publicToken }),
            })
            if (!exchange.ok) throw new Error("Exchange failed")
            toast({ title: "Connected", description: "Credit account data will sync shortly." })
            await refreshCreditData()
          } catch (error) {
            toast({ title: "Sync failed", description: "Could not save connection.", variant: "destructive" })
          }
        },
        onExit: (err) => {
          if (err) {
            toast({ title: "Connection canceled", description: "No changes were made." })
          }
        },
      })
      handler.open()
    } catch (error) {
      toast({ title: "Plaid error", description: "Could not open Plaid Link.", variant: "destructive" })
    }
  }

  const handleConnectCredit = () => {
    void openPlaidLink()
  }

  const handleRefresh = async () => {
    setIsRefreshing(true)
    try {
      await refreshCreditData()
    } finally {
      setIsRefreshing(false)
    }
  }

  return (
    <div className="container mx-auto p-6 space-y-8">

      <div className="grid gap-4 md:gap-5 md:grid-cols-7">
        <div className="md:col-span-4 space-y-6 md:max-h-[calc(100vh-180px)] md:overflow-y-auto md:pr-3 md:pb-2">
          {/* Credit Score Card */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div>
                <CardTitle>Credit Score</CardTitle>
                <CardDescription>Your current credit score and history</CardDescription>
              </div>
              <Tabs defaultValue={selectedBureau} onValueChange={handleBureauChange}>
                <TabsList>
                  <TabsTrigger value="Experian">Experian</TabsTrigger>
                  <TabsTrigger value="Equifax">Equifax</TabsTrigger>
                  <TabsTrigger value="TransUnion">TransUnion</TabsTrigger>
                </TabsList>
              </Tabs>
            </CardHeader>
            <CardContent className="pt-6">
              {hasScoreData ? (
                <div className="flex flex-col items-center justify-center space-y-6">
                  <div className="relative flex items-center justify-center w-48 h-48">
                    <svg className="w-full h-full" viewBox="0 0 100 100">
                      <circle
                        className="text-gray-200 stroke-current"
                        strokeWidth="8"
                        cx="50"
                        cy="50"
                        r="40"
                        fill="transparent"
                      ></circle>
                      <circle
                        className={cn(
                          "stroke-current",
                          scorePercentage >= 80
                            ? "text-green-500"
                            : scorePercentage >= 60
                              ? "text-green-400"
                              : scorePercentage >= 40
                                ? "text-yellow-500"
                                : scorePercentage >= 20
                                  ? "text-orange-500"
                                  : "text-red-500",
                        )}
                        strokeWidth="8"
                        strokeLinecap="round"
                        strokeDasharray={`${scorePercentage * 2.51} 251`}
                        strokeDashoffset="0"
                        cx="50"
                        cy="50"
                        r="40"
                        fill="transparent"
                        transform="rotate(-90 50 50)"
                      ></circle>
                    </svg>
                    <div className="absolute flex flex-col items-center justify-center">
                      <span className="text-4xl font-bold">{currentScore}</span>
                      {scoreCategory && (
                        <span className={cn("text-sm font-medium", scoreCategory.color)}>{scoreCategory.label}</span>
                      )}
                      <div className="flex items-center mt-1">
                        {scoreChange === "increase" ? (
                          <>
                            <ArrowUp className="h-4 w-4 text-green-500 mr-1" />
                            <span className="text-xs text-green-500">+{scoreDifference}</span>
                          </>
                        ) : scoreChange === "decrease" ? (
                          <>
                            <ArrowDown className="h-4 w-4 text-red-500 mr-1" />
                            <span className="text-xs text-red-500">{scoreDifference}</span>
                          </>
                        ) : (
                          <span className="text-xs text-gray-500">No change</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="w-full flex justify-between text-sm text-muted-foreground">
                    <span>Poor</span>
                    <span>Fair</span>
                    <span>Good</span>
                    <span>Very Good</span>
                    <span>Excellent</span>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center gap-3 py-10 text-center text-sm text-muted-foreground">
                  <Shield className="h-6 w-6 text-primary" />
                  <p>No credit score data yet. Connect your credit providers to start tracking.</p>
                  <Button onClick={handleConnectCredit} disabled={linkLoading} className="rounded-full">
                    {linkLoading ? "Starting..." : "Connect credit data"}
                  </Button>
                </div>
              )}
            </CardContent>
            <CardFooter className="flex justify-between">
              {hasScoreData ? (
                <>
                  <Button variant="outline">View Score Details</Button>
                  <Button>Get Credit Report</Button>
                </>
              ) : (
                <Button onClick={handleRefresh} disabled={isRefreshing} className="w-full rounded-full">
                  {isRefreshing ? "Refreshing" : "Refresh now"}
                </Button>
              )}
            </CardFooter>
          </Card>

          {/* Credit Factors */}
          <Card>
            <CardHeader>
              <CardTitle>Credit Factors</CardTitle>
              <CardDescription>Factors affecting your credit score</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {factors.map((factor) => (
                  <div key={factor.id || factor.name} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center">
                        {factor.status === "excellent" || factor.status === "good" ? (
                          <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
                        ) : factor.status === "poor" ? (
                          <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
                        ) : (
                          <Info className="h-5 w-5 text-blue-500 mr-2" />
                        )}
                        <span className="font-medium">{factor.name}</span>
                      </div>
                      <span
                        className={cn(
                          "text-sm font-medium",
                          factor.status === "excellent"
                            ? "text-green-600"
                            : factor.status === "good"
                              ? "text-green-500"
                              : factor.status === "fair"
                                ? "text-yellow-500"
                                : "text-red-500",
                        )}
                      >
                        {factor.status.charAt(0).toUpperCase() + factor.status.slice(1)}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">{factor.description}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-3 space-y-6 md:max-h-[calc(100vh-180px)] md:overflow-y-auto md:pl-3 md:pb-2">
          {/* Credit Accounts */}
          <Card>
            <CardHeader>
              <CardTitle>Credit Accounts</CardTitle>
              <CardDescription>Your active credit accounts</CardDescription>
            </CardHeader>
            <CardContent>
              {accounts.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-3 py-10 text-center text-sm text-muted-foreground">
                  <CreditCard className="h-6 w-6 text-primary" />
                  <p>No credit account data yet. Connect your institutions to start tracking balances.</p>
                  <Button variant="outline" className="rounded-full" onClick={handleConnectCredit} disabled={linkLoading}>
                    {linkLoading ? "Starting..." : "Connect credit accounts"}
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {accounts.map((account) => (
                    <div key={account.id} className="p-4 border rounded-lg space-y-3">
                      <div className="flex justify-between items-center">
                        <div className="flex items-center">
                          <CreditCard className="h-5 w-5 mr-2 text-primary" />
                          <span className="font-medium">{account.name}</span>
                        </div>
                        <span
                          className={cn(
                            "text-xs px-2 py-1 rounded-full",
                            account.paymentStatus === "current"
                              ? "bg-green-100 text-green-800"
                              : "bg-red-100 text-red-800",
                          )}
                        >
                          {account.paymentStatus === "current" ? "Good Standing" : "Past Due"}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div>
                          <p className="text-muted-foreground">Balance</p>
                          <p className="font-medium">${account.balance.toLocaleString()}</p>
                        </div>
                        {account.creditLimit && (
                          <div>
                            <p className="text-muted-foreground">Credit Limit</p>
                            <p className="font-medium">${account.creditLimit.toLocaleString()}</p>
                          </div>
                        )}
                        {account.utilization && (
                          <div>
                            <p className="text-muted-foreground">Utilization</p>
                            <p className="font-medium">{account.utilization}%</p>
                          </div>
                        )}
                        <div>
                          <p className="text-muted-foreground">Last Reported</p>
                          <p className="font-medium">{new Date(account.lastReported).toLocaleDateString()}</p>
                        </div>
                      </div>

                      {account.utilization && (
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">Credit Utilization</p>
                          <Progress
                            value={account.utilization}
                            className="h-2"
                            indicatorClassName={cn(
                              account.utilization > 70
                                ? "bg-red-500"
                                : account.utilization > 30
                                  ? "bg-yellow-500"
                                  : "bg-green-500",
                            )}
                          />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
            <CardFooter>
              <Button variant="outline" className="w-full">
                View All Accounts
              </Button>
            </CardFooter>
          </Card>

          {/* Credit Building Tips */}
          <Card>
            <CardHeader>
              <CardTitle>Credit Building Tips</CardTitle>
              <CardDescription>Ways to improve your credit score</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <Shield className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <h4 className="font-medium">Pay bills on time</h4>
                    <p className="text-sm text-muted-foreground">
                      Payment history accounts for 35% of your credit score. Set up automatic payments to avoid missing
                      due dates.
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <TrendingUp className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <h4 className="font-medium">Keep credit utilization low</h4>
                    <p className="text-sm text-muted-foreground">
                      Try to keep your credit card balances below 30% of your credit limits to improve your score.
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <Award className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <h4 className="font-medium">Maintain a good credit mix</h4>
                    <p className="text-sm text-muted-foreground">
                      Having different types of credit accounts (credit cards, loans, mortgage) can positively impact
                      your score.
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <Clock className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <h4 className="font-medium">Keep old accounts open</h4>
                    <p className="text-sm text-muted-foreground">
                      The length of your credit history matters. Keeping older accounts open can help improve your
                      score.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <Button variant="outline" className="w-full">
                Learn More About Credit
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  )
}

