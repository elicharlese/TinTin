"use client"

import { useState, useEffect } from "react"
import { useConnection, useWallet } from "@solana/wallet-adapter-react"
import { PublicKey, Transaction, SystemProgram, LAMPORTS_PER_SOL } from "@solana/web3.js"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Loader2, Wallet, CheckCircle, AlertCircle, Copy, ExternalLink, CreditCard } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/hooks/use-auth"

interface CryptoPaymentModalProps {
  isOpen: boolean
  onClose: () => void
  planName: string
  planPrice: number // in USD
  treasuryAddress: string
  requiredLamports: number
  onPaymentSuccess: (signature: string) => void
}

export function CryptoPaymentModal({
  isOpen,
  onClose,
  planName,
  planPrice,
  treasuryAddress,
  requiredLamports,
  onPaymentSuccess
}: CryptoPaymentModalProps) {
  const { connection } = useConnection()
  const { publicKey, sendTransaction } = useWallet()
  const { toast } = useToast()
  const { user, updateUser } = useAuth()

  const [isProcessing, setIsProcessing] = useState(false)
  const [transactionSignature, setTransactionSignature] = useState<string | null>(null)
  const [balance, setBalance] = useState<number | null>(null)

  const walletVendors = [
    {
      name: "Solflare",
      description: "Buy SOL with the Solflare wallet",
      url: "https://solflare.com",
      icon: "🔥"
    },
    {
      name: "Phantom", 
      description: "Connect Phantom wallet",
      url: "https://phantom.app",
      icon: "👻"
    },
    {
      name: "Backpack",
      description: "Use Backpack wallet",
      url: "https://backpack.app",
      icon: "🎒"
    }
  ]

  useEffect(() => {
    if (publicKey && isOpen) {
      connection.getBalance(publicKey).then(balance => {
        setBalance(balance / LAMPORTS_PER_SOL)
      }).catch(console.error)
    }
  }, [publicKey, connection, isOpen])

  const handleWalletPayment = (vendorName: string) => {
    if (!publicKey) {
      toast({
        title: "Wallet not connected",
        description: `Please connect your ${vendorName} wallet to proceed with payment.`,
        variant: "destructive"
      })
      return
    }
    
    if (hasInsufficientBalance) {
      toast({
        title: "Insufficient balance",
        description: "You don't have enough SOL to complete this transaction.",
        variant: "destructive"
      })
      return
    }
    
    handlePayment()
  }

  const handlePayment = async () => {
    if (!publicKey || !sendTransaction) {
      toast({
        title: "Wallet not connected",
        description: "Please connect your Solana wallet to proceed with payment.",
        variant: "destructive"
      })
      return
    }

    setIsProcessing(true)

    try {
      // Create the transaction
      const transaction = new Transaction().add(
        SystemProgram.transfer({
          fromPubkey: publicKey,
          toPubkey: new PublicKey(treasuryAddress),
          lamports: requiredLamports,
        })
      )

      // Get recent blockhash
      const { blockhash } = await connection.getRecentBlockhash()
      transaction.recentBlockhash = blockhash
      transaction.feePayer = publicKey

      // Send the transaction
      const signature = await sendTransaction(transaction, connection)

      // Wait for confirmation
      toast({
        title: "Payment submitted",
        description: "Confirming transaction on Solana...",
      })

      // Confirm the transaction
      await connection.confirmTransaction(signature, 'confirmed')

      setTransactionSignature(signature)
      handlePaymentSuccess(signature)

    } catch (error) {
      console.error('Payment error:', error)
      toast({
        title: "Payment failed",
        description: error instanceof Error ? error.message : "An error occurred during payment.",
        variant: "destructive"
      })
    } finally {
      setIsProcessing(false)
    }
  }

  const handlePaymentSuccess = async (signature: string) => {
    if (!paymentModal.plan) return

    try {
      // Check if user is authenticated
      if (!publicKey) {
        toast({
          title: "Authentication Required",
          description: "Please connect your wallet first to complete the payment.",
          variant: "destructive"
        })
        return
      }

      // Plan hierarchy for upgrades/downgrades
      const planHierarchy = ['Free', 'Family', 'Corporate', 'TinTin']
      const currentPlanIndex = planHierarchy.indexOf(user?.plan || 'Free')
      const newPlanIndex = planHierarchy.indexOf(paymentModal.plan)
      
      const isUpgrade = newPlanIndex > currentPlanIndex
      const isDowngrade = newPlanIndex < currentPlanIndex

      // Update user plan locally
      if (user) {
        updateUser({ 
          plan: paymentModal.plan,
          planUpdatedAt: new Date().toISOString()
        })
      }

      setPaymentModal({ isOpen: false, plan: null, config: null })

      // Show appropriate success message
      const action = isUpgrade ? 'upgraded' : isDowngrade ? 'downgraded' : 'activated'
      toast({
        title: "Payment successful!",
        description: `Successfully ${action} to ${paymentModal.config.planName} plan.`,
      })

      // Show additional info for upgrades/downgrades
      if (isUpgrade) {
        setTimeout(() => {
          toast({
            title: "Plan Upgrade",
            description: `You now have access to all ${paymentModal.plan} features!`,
          })
        }, 2000)
      } else if (isDowngrade) {
        setTimeout(() => {
          toast({
            title: "Plan Changed",
            description: `Your plan has been changed. Some features may no longer be available.`,
          })
        }, 2000)
      }

      // Show development mode notice
      setTimeout(() => {
        toast({
          title: "Development Mode",
          description: "Payment processed without backend confirmation. Plan updated locally.",
        })
      }, 3000)

    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to confirm payment",
        variant: "destructive"
      })
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    toast({
      title: "Copied to clipboard",
      description: "Address copied successfully.",
    })
  }

  const hasInsufficientBalance = balance !== null && balance < (requiredLamports / LAMPORTS_PER_SOL)

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md md:max-w-lg rounded-2xl border border-white/10 bg-card/95 px-4 py-4 sm:px-6 sm:py-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="space-y-2">
          <DialogTitle className="flex items-center gap-2 text-lg sm:text-xl">
            <Wallet className="h-5 w-5" />
            Upgrade to {planName}
          </DialogTitle>
          <DialogDescription className="text-sm sm:text-base">
            Complete your crypto payment to activate the {planName} plan.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          {/* Plan Details */}
          <Card>
            <CardContent className="px-4 py-4 sm:px-5 sm:py-5">
              <div className="flex justify-between items-center mb-2">
                <span className="font-medium text-sm sm:text-base">{planName} Plan</span>
                <Badge variant="secondary" className="text-xs sm:text-sm">${planPrice}/month</Badge>
              </div>
              <div className="text-xs sm:text-sm text-muted-foreground">
                {(requiredLamports / LAMPORTS_PER_SOL).toFixed(4)} SOL required
              </div>
            </CardContent>
          </Card>

          {/* Wallet Balance */}
          {balance !== null && (
            <Card>
              <CardContent className="px-4 py-4 sm:px-5 sm:py-5">
                <div className="flex justify-between items-center">
                  <span className="text-xs sm:text-sm">Your Balance</span>
                  <span className={`text-xs sm:text-sm font-medium ${hasInsufficientBalance ? 'text-red-600' : 'text-green-600'}`}>
                    {balance.toFixed(4)} SOL
                  </span>
                </div>
                {hasInsufficientBalance && (
                  <div className="flex items-center gap-1 mt-2 text-xs text-red-600">
                    <AlertCircle className="h-3 w-3" />
                    Insufficient balance for this transaction
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          
          {/* Wallet Purchase Prompts */}
          <Card>
            <CardContent className="px-4 py-4 sm:px-5 sm:py-5 space-y-3">
              <div>
                <div className="text-sm font-medium">Pay with wallet</div>
                <p className="text-xs text-muted-foreground">
                  Click any wallet button to proceed with the payment using your connected Solana wallet.
                </p>
              </div>
              <div className="grid gap-2 sm:grid-cols-3">
                {walletVendors.map((vendor) => (
                  <Button
                    key={vendor.name}
                    variant="outline"
                    className="w-full flex-col items-center h-auto py-4 px-3"
                    onClick={() => handleWalletPayment(vendor.name)}
                    disabled={isProcessing || hasInsufficientBalance}
                  >
                    <span className="text-lg mb-1">{vendor.icon}</span>
                    <span className="text-xs sm:text-sm font-semibold">{vendor.name}</span>
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Transaction Status */}
          {transactionSignature && (
            <Card className="border-green-200 bg-green-50">
              <CardContent className="px-4 py-4 sm:px-5 sm:py-5">
                <div className="flex items-center gap-2 text-green-700">
                  <CheckCircle className="h-4 w-4" />
                  <span className="text-sm font-medium">Payment Confirmed!</span>
                </div>
                <div className="mt-2 text-xs text-green-600 break-all">
                  Transaction: {transactionSignature.slice(0, 8)}...{transactionSignature.slice(-8)}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-3 w-full text-xs sm:text-sm"
                  onClick={() => window.open(`https://solscan.io/tx/${transactionSignature}`, '_blank')}
                >
                  <ExternalLink className="h-3 w-3 mr-1" />
                  View on Solscan
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Action Buttons */}
          <div className="flex gap-2 sm:gap-3 pt-2 flex-col sm:flex-row">
            <Button variant="outline" onClick={onClose} className="flex-1 text-sm sm:text-base">
              Cancel
            </Button>
            {!transactionSignature && (
              <Button
                onClick={handlePayment}
                disabled={isProcessing || !publicKey || hasInsufficientBalance}
                className="flex-1 text-sm sm:text-base py-2 sm:py-3"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <CreditCard className="mr-2 h-4 w-4" />
                    Pay {(requiredLamports / LAMPORTS_PER_SOL).toFixed(4)} SOL
                  </>
                )}
              </Button>
            )}
            {transactionSignature && (
              <Button onClick={onClose} className="flex-1 text-sm sm:text-base">
                Close
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}