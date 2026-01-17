"use client"

import React from "react"
import { Button } from "@/components/ui/button"
import { ArrowRight } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useWalletModal } from "@solana/wallet-adapter-react-ui"

export default function CTASection() {
  const router = useRouter()
  const { setVisible } = useWalletModal()

  return (
    <section className="container mx-auto px-4 py-20 md:py-24 text-center">
      <h2 className="text-3xl md:text-5xl font-bold mb-6">Ready to transform your finances?</h2>
      <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
        Join thousands of users who have taken control of their financial future with TinTin.
      </p>

      <Button
        size="lg"
        className="text-lg px-8 py-6 rounded-xl shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-all"
        onClick={() => {
          router.push("/dashboard")
          setVisible(true)
        }}
      >
        <span className="inline-flex items-center gap-2">
          Get Started Now
          <ArrowRight className="h-5 w-5" />
        </span>
      </Button>
    </section>
  )
}
