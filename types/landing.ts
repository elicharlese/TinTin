import { ReactNode } from "react"

export interface FeatureCardProps {
  icon: ReactNode
  title: string
  description: string
}

export interface TestimonialCardProps {
  quote: string
  author: string
  role: string
}

export interface LandingPageSection {
  id: string
  title: string
  description?: string
  visible: boolean
}

export interface LandingPageConfig {
  hero: LandingPageSection
  features: LandingPageSection
  testimonials: LandingPageSection
  cta: LandingPageSection
}

export interface Feature {
  icon: ReactNode
  title: string
  description: string
  category: "budgeting" | "investments" | "accounts" | "insights" | "security" | "goals"
}

export interface Testimonial {
  quote: string
  author: string
  role: string
  rating: number
  image?: string
}
