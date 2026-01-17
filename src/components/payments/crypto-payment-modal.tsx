"use client"

import { useState, useEffect } from "react"
import { useConnection, useWallet } from "@solana/wallet-adapter-react"
import { PublicKey, Transaction, SystemProgram, LAMPORTS_PER_SOL } from "@solana/web3.js"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Loader2, Wallet, CheckCircle, AlertCircle, Copy, ExternalLink } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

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

  const [isProcessing, setIsProcessing] = useState(false)
  const [transactionSignature, setTransactionSignature] = useState<string | null>(null)
  const [balance, setBalance] = useState<number | null>(null)

  const walletVendors = [
    {
      name: "Solflare",
      description: "Buy SOL with the Solflare wallet",
      url: "https://solflare.com/download"
    },
    {
      name: "Phantom",
      description: "Purchase through Phantom in a few taps",
      url: "https://phantom.app/download"
    },
    {
      name: "MetaMask",
      description: "Use MetaMask + Solana bridge",
      url: "https://portfolio.metamask.io/buy"
    }
  ]

  useEffect(() => {
    if (publicKey && isOpen) {
      connection.getBalance(publicKey).then(balance => {
        setBalance(balance / LAMPORTS_PER_SOL)
      }).catch(console.error)
    }
  }, [publicKey, connection, isOpen])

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
      onPaymentSuccess(signature)

      toast({
        title: "Payment successful!",
        description: `${planName} plan activated successfully.`,
      })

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
      <DialogContent className="max-w-lg rounded-3xl border border-white/10 bg-card/95 px-6 py-6 sm:px-10 sm:py-8 shadow-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Wallet className="h-5 w-5" />
            Upgrade to {planName}
          </DialogTitle>
          <DialogDescription>
            Complete your crypto payment to activate the {planName} plan.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          {/* Plan Details */}
          <Card>
            <CardContent className="px-5 py-5">
              <div className="flex justify-between items-center mb-2">
                <span className="font-medium">{planName} Plan</span>
                <Badge variant="secondary">${planPrice}/month</Badge>
              </div>
              <div className="text-sm text-muted-foreground">
                {(requiredLamports / LAMPORTS_PER_SOL).toFixed(4)} SOL required
              </div>
            </CardContent>
          </Card>

          {/* Wallet Balance */}
          {balance !== null && (
            <Card>
              <CardContent className="px-5 py-5">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Your Balance</span>
                  <span className={`text-sm font-medium ${hasInsufficientBalance ? 'text-red-600' : 'text-green-600'}`}>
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

          {/* Treasury Address */}
          <Card>
            <CardContent className="px-5 py-5">
              <div className="text-sm font-medium mb-2">Payment Address</div>
              <div className="flex items-center gap-2 rounded-lg bg-muted/60 px-3 py-2 text-xs font-mono">
                <span className="flex-1 truncate">{treasuryAddress}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyToClipboard(treasuryAddress)}
                  className="h-6 w-6 p-0"
                >
                  <Copy className="h-3 w-3" />
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Wallet Purchase Prompts */}
          <Card>
            <CardContent className="px-5 py-5 space-y-3">
              <div>
                <div className="text-sm font-medium">Purchase via wallet</div>
                <p className="text-xs text-muted-foreground">
                  Prefer a guided buy flow? Choose a wallet to finish your SOL purchase directly.
                </p>
              </div>
              <div className="grid gap-2 sm:grid-cols-3">
                {walletVendors.map((vendor) => (
                  <Button
                    key={vendor.name}
                    variant="outline"
                    className="w-full flex-col items-start h-auto"
                    onClick={() => window.open(vendor.url, "_blank", "noopener,noreferrer")}
                  >
                    <span className="text-sm font-semibold">{vendor.name}</span>
                    <span className="text-xs text-muted-foreground leading-tight">{vendor.description}</span>
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Transaction Status */}
          {transactionSignature && (
            <Card className="border-green-200 bg-green-50">
              <CardContent className="px-5 py-5">
                <div className="flex items-center gap-2 text-green-700">
                  <CheckCircle className="h-4 w-4" />
                  <span className="text-sm font-medium">Payment Confirmed!</span>
                </div>
                <div className="mt-2 text-xs text-green-600">
                  Transaction: {transactionSignature.slice(0, 8)}...{transactionSignature.slice(-8)}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-2 w-full"
                  onClick={() => window.open(`https://solscan.io/tx/${transactionSignature}`, '_blank')}
                >
                  <ExternalLink className="h-3 w-3 mr-1" />
                  View on Solscan
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 pt-2">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            {!transactionSignature && (
              <Button
                onClick={handlePayment}
                disabled={isProcessing || !publicKey || hasInsufficientBalance}
                className="flex-1"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Wallet className="h-4 w-4 mr-2" />
                    Pay {planPrice} USD
                  </>
                )}
              </Button>
            )}
            {transactionSignature && (
              <Button onClick={onClose} className="flex-1">
                Close
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}