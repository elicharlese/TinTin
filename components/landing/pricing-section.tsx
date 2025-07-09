import React from "react"
import { Button } from "@/components/ui/button"
import { Check } from "lucide-react"
import AuthModal from "@/components/auth-modal"

export default function PricingSection() {
  return (
    <div className="container mx-auto px-4 py-16">
      <div className="text-center mb-12">
        <h2 className="text-3xl font-bold mb-4">Simple, transparent pricing</h2>
        <p className="text-lg text-muted-foreground">Start free, upgrade when you're ready</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
        {/* Free Plan */}
        <div className="bg-card border rounded-xl p-6 shadow-sm">
          <div className="text-center mb-6">
            <h3 className="text-xl font-semibold mb-2">Free</h3>
            <div className="text-3xl font-bold mb-2">$0</div>
            <p className="text-muted-foreground">Perfect for getting started</p>
          </div>
          
          <ul className="space-y-3 mb-6">
            <li className="flex items-center gap-2">
              <Check className="h-4 w-4 text-primary" />
              <span>Up to 3 accounts</span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="h-4 w-4 text-primary" />
              <span>Basic budgeting tools</span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="h-4 w-4 text-primary" />
              <span>Transaction tracking</span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="h-4 w-4 text-primary" />
              <span>Mobile app access</span>
            </li>
          </ul>
          
          <AuthModal>
            <Button variant="outline" className="w-full">
              Get Started Free
            </Button>
          </AuthModal>
        </div>

        {/* Pro Plan */}
        <div className="bg-card border-2 border-primary rounded-xl p-6 shadow-sm relative">
          <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
            <span className="bg-primary text-primary-foreground px-3 py-1 rounded-full text-sm font-medium">
              Most Popular
            </span>
          </div>
          
          <div className="text-center mb-6">
            <h3 className="text-xl font-semibold mb-2">Pro</h3>
            <div className="text-3xl font-bold mb-2">$9.99</div>
            <p className="text-muted-foreground">Per month, for power users</p>
          </div>
          
          <ul className="space-y-3 mb-6">
            <li className="flex items-center gap-2">
              <Check className="h-4 w-4 text-primary" />
              <span>Unlimited accounts</span>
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
            <li className="flex items-center gap-2">
              <Check className="h-4 w-4 text-primary" />
              <span>Priority support</span>
            </li>
          </ul>
          
          <AuthModal>
            <Button className="w-full">
              Start Pro Trial
            </Button>
          </AuthModal>
        </div>

        {/* Enterprise Plan */}
        <div className="bg-card border rounded-xl p-6 shadow-sm">
          <div className="text-center mb-6">
            <h3 className="text-xl font-semibold mb-2">Enterprise</h3>
            <div className="text-3xl font-bold mb-2">Custom</div>
            <p className="text-muted-foreground">For teams and organizations</p>
          </div>
          
          <ul className="space-y-3 mb-6">
            <li className="flex items-center gap-2">
              <Check className="h-4 w-4 text-primary" />
              <span>Everything in Pro</span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="h-4 w-4 text-primary" />
              <span>Team collaboration</span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="h-4 w-4 text-primary" />
              <span>Custom integrations</span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="h-4 w-4 text-primary" />
              <span>Dedicated support</span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="h-4 w-4 text-primary" />
              <span>SLA guarantee</span>
            </li>
          </ul>
          
          <Button variant="outline" className="w-full">
            Contact Sales
          </Button>
        </div>
      </div>
    </div>
  )
}
