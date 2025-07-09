import React from "react"
import { Button } from "@/components/ui/button"
import { ArrowRight } from "lucide-react"
import AuthModal from "@/components/auth-modal"

export default function CTASection() {
  return (
    <div className="container mx-auto px-4 py-16 text-center">
      <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to transform your finances?</h2>
      <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
        Join thousands of users who have taken control of their financial future with TinTin.
      </p>

      <AuthModal>
        <Button
          size="lg"
          className="text-lg px-8 py-6 rounded-xl shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-all"
        >
          Get Started Now <ArrowRight className="ml-2 h-5 w-5" />
        </Button>
      </AuthModal>
    </div>
  )
}
