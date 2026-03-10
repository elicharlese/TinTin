"use client"

import React, { useState } from "react"
import { Button } from "@/components/ui/button"
import { Check } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useWalletModal } from "@solana/wallet-adapter-react-ui"
import { useAuth } from "@/hooks/use-auth"
import { CryptoPaymentModal } from "@/components/payments/crypto-payment-modal"
import { useToast } from "@/hooks/use-toast"

export default function PricingSection() {
  const router = useRouter()
  const { setVisible } = useWalletModal()
  const { user, updateUser } = useAuth()
  const { toast } = useToast()

  const [paymentModal, setPaymentModal] = useState<{
    isOpen: boolean
    plan: 'family' | 'corporate' | 'tintin' | null
    config: any
  }>({
    isOpen: false,
    plan: null,
    config: null
  })

  const handlePlanPurchase = async (plan: 'family' | 'corporate' | 'tintin') => {
    // For development: show payment modal regardless of user state
    // if (!user) {
    //   setVisible(true)
    //   return
    // }

    try {
      // Hardcoded configuration for development
      const configs = {
        family: {
          treasuryAddress: "CJcpbktyaTPnKTfCyhmh9Yk2hNsr6gLH5NkenavcbAf7",
          priceLamports: 25000000, // $9.99 USD ≈ 0.000025 SOL
          planName: "Family Plan",
          priceUSD: 9.99,
          billingCycle: "monthly"
        },
        corporate: {
          treasuryAddress: "CJcpbktyaTPnKTfCyhmh9Yk2hNsr6gLH5NkenavcbAf7",
          priceLamports: 50000000, // $19.99 USD ≈ 0.00005 SOL
          planName: "Corporate Plan",
          priceUSD: 19.99,
          billingCycle: "monthly"
        },
        tintin: {
          treasuryAddress: "CJcpbktyaTPnKTfCyhmh9Yk2hNsr6gLH5NkenavcbAf7",
          priceLamports: 62500000, // $24.99 USD ≈ 0.0000625 SOL
          planName: "TinTin Plan",
          priceUSD: 24.99,
          billingCycle: "monthly"
        }
      }

      const config = configs[plan]

      setPaymentModal({
        isOpen: true,
        plan,
        config
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load payment configuration",
        variant: "destructive"
      })
    }
  }

  const handlePaymentSuccess = async (signature: string) => {
    if (!paymentModal.plan) return

    try {
      // For development: show success without requiring user authentication
      // TODO: Implement proper user authentication and backend confirmation
      const planNames = {
        family: 'Family',
        corporate: 'Corporate', 
        tintin: 'TinTin'
      }

      // Update user locally if exists, otherwise just show success
      if (user) {
        updateUser({ plan: planNames[paymentModal.plan] })
      }

      setPaymentModal({ isOpen: false, plan: null, config: null })

      toast({
        title: "Payment successful!",
        description: `${paymentModal.config.planName} plan activated successfully.`,
      })

      // Show a note about development mode
      setTimeout(() => {
        toast({
          title: "Development Mode",
          description: "Payment processed without backend confirmation. Plan updated locally.",
        })
      }, 2000)

    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to confirm payment",
        variant: "destructive"
      })
    }
  }

  return (
    <div className="container mx-auto px-4 py-20 md:py-24">
      <div className="text-center mb-16">
        <h2 className="text-3xl md:text-4xl font-bold mb-4">Simple, transparent pricing</h2>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">Start free, upgrade when you&rsquo;re ready</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
        {/* Family Plan */}
        <div className="bg-card border rounded-xl p-6 shadow-sm flex flex-col h-full">
          <div className="text-center mb-6">
            <h3 className="text-xl font-semibold mb-2">Family Plan</h3>
            <div className="text-3xl font-bold mb-2">$9.99</div>
            <p className="text-muted-foreground">Per month, for families</p>
          </div>

          <ul className="space-y-3 mb-6 flex-1">
            <li className="flex items-center gap-2">
              <Check className="h-4 w-4 text-primary" />
              <span>All features included</span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="h-4 w-4 text-primary" />
              <span>Family-specific functionalities</span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="h-4 w-4 text-primary" />
              <span>Advanced budgeting & goals</span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="h-4 w-4 text-primary" />
              <span>Investment tracking</span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="h-4 w-4 text-primary" />
              <span>AI-powered insights</span>
            </li>
          </ul>

          <Button
            variant="outline"
            className="w-full mt-auto"
            onClick={() => handlePlanPurchase('family')}
          >
            Start Family Plan
          </Button>
        </div>

        {/* Corporate Plan */}
        <div className="bg-card border rounded-xl p-6 shadow-sm flex flex-col h-full">
          <div className="text-center mb-6">
            <h3 className="text-xl font-semibold mb-2">Corporate Plan</h3>
            <div className="text-3xl font-bold mb-2">$19.99</div>
            <p className="text-muted-foreground">Per month, for businesses</p>
          </div>

          <ul className="space-y-3 mb-6 flex-1">
            <li className="flex items-center gap-2">
              <Check className="h-4 w-4 text-primary" />
              <span>All features included</span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="h-4 w-4 text-primary" />
              <span>Corporate-specific functionalities</span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="h-4 w-4 text-primary" />
              <span>Team collaboration</span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="h-4 w-4 text-primary" />
              <span>Advanced analytics</span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="h-4 w-4 text-primary" />
              <span>Priority support</span>
            </li>
          </ul>

          <Button
            className="w-full mt-auto"
            onClick={() => handlePlanPurchase('corporate')}
          >
            Start Corporate Plan
          </Button>
        </div>

        {/* TinTin Plan */}
        <div className="bg-card border-2 border-primary rounded-xl p-6 shadow-sm relative flex flex-col h-full">
          <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
            <span className="bg-primary text-primary-foreground px-3 py-1 rounded-full text-sm font-medium">
              Most Popular
            </span>
          </div>

          <div className="text-center mb-6">
            <h3 className="text-xl font-semibold mb-2">TinTin Plan</h3>
            <div className="text-3xl font-bold mb-2">$24.99</div>
            <p className="text-muted-foreground">Per month, unified access</p>
          </div>

          <ul className="space-y-3 mb-6 flex-1">
            <li className="flex items-center gap-2">
              <Check className="h-4 w-4 text-primary" />
              <span>Combines Family & Corporate</span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="h-4 w-4 text-primary" />
              <span>All features included</span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="h-4 w-4 text-primary" />
              <span>Mixed-use scenarios</span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="h-4 w-4 text-primary" />
              <span>Custom integrations</span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="h-4 w-4 text-primary" />
              <span>Dedicated support</span>
            </li>
          </ul>

          <Button
            className="w-full mt-auto"
            onClick={() => handlePlanPurchase('tintin')}
          >
            Start TinTin Plan
          </Button>
        </div>
      </div>

      {/* Crypto Payment Modal */}
      {paymentModal.config && (
        <CryptoPaymentModal
          isOpen={paymentModal.isOpen}
          onClose={() => setPaymentModal({ isOpen: false, plan: null, config: null })}
          planName={paymentModal.config.planName}
          planPrice={paymentModal.config.priceUSD}
          treasuryAddress={paymentModal.config.treasuryAddress}
          requiredLamports={paymentModal.config.priceLamports}
          onPaymentSuccess={handlePaymentSuccess}
        />
      )}
    </div>
  )
}
