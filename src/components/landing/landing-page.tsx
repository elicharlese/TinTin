import React from "react"
import HeroSection from "./hero-section"
import FeaturesSection from "./features-section"
import CompetitiveAdvantages from "./competitive-advantages"
import TestimonialsSection from "./testimonials-section"
import PricingSection from "./pricing-section"
import FAQSection from "./faq-section"
import CTASection from "./cta-section"
import LandingFooter from "./landing-footer"
import { LandingNav } from "./landing-nav"

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-background/80 font-quicksand">
      <LandingNav />
      <main>
        <HeroSection />
        <FeaturesSection />
        <CompetitiveAdvantages />
        <TestimonialsSection />
        <PricingSection />
        <FAQSection />
        <CTASection />
      </main>
      <LandingFooter />
    </div>
  )
}
