import React from "react"
import HeroSection from "./hero-section"
import FeaturesSection from "./features-section"
import TestimonialsSection from "./testimonials-section"
import PricingSection from "./pricing-section"
import FAQSection from "./faq-section"
import CTASection from "./cta-section"
import LandingFooter from "./landing-footer"

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-background/80 font-quicksand">
      <HeroSection />
      <FeaturesSection />
      <TestimonialsSection />
      <PricingSection />
      <FAQSection />
      <CTASection />
      <LandingFooter />
    </div>
  )
}
