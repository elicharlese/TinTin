"use client"

import { ContactPage } from "@/components/pages/contact-page"
import { LandingNav } from "@/components/landing/landing-nav"
import LandingFooter from "@/components/landing/landing-footer"

export default function Contact() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-background/80 flex flex-col">
      <LandingNav className="sticky top-0 z-40 border-b border-white/10 bg-background/80 backdrop-blur-xl" />
      <main className="flex-1">
        <section className="container mx-auto px-4 py-12 md:py-16">
          <ContactPage />
        </section>
      </main>
      <LandingFooter />
    </div>
  )
}