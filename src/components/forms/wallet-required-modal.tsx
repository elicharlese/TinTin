"use client"

import { useEffect, useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Wallet, CreditCard, CheckCircle, TrendingUp, PieChart, Target, DollarSign } from "lucide-react"
import { useWalletModal } from "@solana/wallet-adapter-react-ui"
import { useConnection, useWallet } from "@solana/wallet-adapter-react"
import { PublicKey, SystemProgram, Transaction } from "@solana/web3.js"
import { useAuth } from "@/hooks/use-auth"
import { toast } from "@/components/ui/use-toast"

interface WalletRequiredModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function WalletRequiredModal({ open, onOpenChange }: WalletRequiredModalProps) {
  const { setVisible } = useWalletModal()
  const { connection } = useConnection()
  const { publicKey, sendTransaction } = useWallet()
  const { walletAuthHeaders, ensureWalletAuth, walletConnected } = useAuth()
  const [isPurchasing, setIsPurchasing] = useState(false)

  useEffect(() => {
    if (open && walletConnected) {
      onOpenChange(false)
    }
  }, [open, walletConnected, onOpenChange])

  const shouldShow = open && !walletConnected

  const handleConnectWallet = () => {
    if (walletConnected) {
      toast({
        title: "Wallet already connected",
        description: "You're good to go!",
      })
      onOpenChange(false)
      return
    }

    setVisible(true)
    onOpenChange(false)
  }

  const handlePurchasePro = async () => {
    setIsPurchasing(true)
    try {
      if (!publicKey) {
        setVisible(true)
        return
      }

      if (!walletAuthHeaders) {
        await ensureWalletAuth()
      }

      const treasuryAddress = process.env.NEXT_PUBLIC_PRO_TREASURY_WALLET
      const lamportsRaw = process.env.NEXT_PUBLIC_PRO_PRICE_LAMPORTS

      if (!treasuryAddress || !lamportsRaw) {
        toast({
          variant: "destructive",
          title: "Billing not configured",
          description: "Missing NEXT_PUBLIC_PRO_TREASURY_WALLET or NEXT_PUBLIC_PRO_PRICE_LAMPORTS.",
        })
        return
      }

      const treasury = new PublicKey(treasuryAddress)
      const lamports = Math.floor(Number(lamportsRaw))
      if (!Number.isFinite(lamports) || lamports <= 0) {
        toast({
          variant: "destructive",
          title: "Billing misconfigured",
          description: "NEXT_PUBLIC_PRO_PRICE_LAMPORTS must be a positive number.",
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
          ...(walletAuthHeaders ?? {}),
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

      toast({
        title: "Pro activated",
        description: "Your account has been upgraded to Pro.",
      })
      onOpenChange(false)
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Payment failed",
        description: error instanceof Error ? error.message : "Unknown error",
      })
    } finally {
      setIsPurchasing(false)
    }
  }

  const accessibleFeatures = [
    {
      icon: TrendingUp,
      title: "Market Insights",
      description: "View real-time market data and trends"
    },
    {
      icon: PieChart,
      title: "Portfolio Overview",
      description: "Basic portfolio tracking and analytics"
    },
    {
      icon: Target,
      title: "Goal Setting",
      description: "Set and monitor financial goals"
    },
    {
      icon: DollarSign,
      title: "Budget Tracking",
      description: "Monitor your spending and savings"
    }
  ]

  if (!shouldShow) {
    return null
  }

  return (
    <Dialog open={shouldShow} onOpenChange={onOpenChange}>
      <DialogContent
        hideOverlay
        className="w-[min(92vw,900px)] sm:w-[min(90vw,960px)] max-h-[80vh] overflow-y-auto overscroll-contain scroll-smooth hide-scrollbar [-webkit-overflow-scrolling:touch] backdrop-blur-none"
      >
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-center">Connect Your Wallet</DialogTitle>
          <DialogDescription className="text-center">
            Unlock full access to TinTin by connecting your wallet or upgrading to Pro
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Accessible Features */}
          <div>
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              Accessible Features (Free)
            </h3>
            <div className="grid gap-3">
              {accessibleFeatures.map((feature, index) => (
                <Card key={index} className="border-muted">
                  <CardContent className="flex items-center gap-3 p-4">
                    <feature.icon className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <h4 className="font-medium">{feature.title}</h4>
                      <p className="text-sm text-muted-foreground">{feature.description}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Pro Features Teaser */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Upgrade to Pro for More</h3>
            <Card className="border-primary/20 bg-primary/5">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Badge variant="secondary" className="bg-primary text-primary-foreground">
                      Pro
                    </Badge>
                    Advanced Features
                  </CardTitle>
                  <div className="text-right">
                    <div className="text-2xl font-bold">$9.99</div>
                    <div className="text-sm text-muted-foreground">One-time payment</div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    Unlimited portfolio tracking
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    Advanced analytics and reporting
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    Priority support
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    Export data and reports
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col gap-3">
            <Button
              onClick={handleConnectWallet}
              className="w-full"
              size="lg"
              disabled={walletConnected}
            >
              <Wallet className="mr-2 h-4 w-4" />
              {walletConnected ? "Wallet connected" : "Connect Wallet"}
            </Button>

            <Button
              onClick={handlePurchasePro}
              variant="outline"
              className="w-full"
              size="lg"
              disabled={isPurchasing}
            >
              <CreditCard className="mr-2 h-4 w-4" />
              {isPurchasing ? "Processing..." : "Purchase Pro - $9.99"}
            </Button>
          </div>

          <p className="text-xs text-muted-foreground text-center">
            By connecting your wallet or purchasing Pro, you agree to our Terms of Service and Privacy Policy.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  )
}