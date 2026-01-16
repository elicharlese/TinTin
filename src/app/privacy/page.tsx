import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "TinTin Privacy Policy",
  description: "Learn how TinTin collects, stores, and protects your data.",
}

const sections = [
  {
    title: "Data We Collect",
    body:
      "We collect account details, connected financial account metadata, wallet addresses, and usage telemetry required to deliver insights, improve the product, and satisfy compliance obligations.",
  },
  {
    title: "How We Use Data",
    body:
      "TinTin processes data to surface analytics, detect fraud, enforce security policies, and provide customer support. We never sell personal information or share it with advertisers.",
  },
  {
    title: "Security & Retention",
    body:
      "Bank-grade encryption, SOC 2 aligned controls, and role-based access keep your data safe. Records are retained only as long as required by regulation or your active subscription.",
  },
]

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-background/70">
      <div className="container mx-auto px-4 py-16 max-w-4xl space-y-10">
        <header className="space-y-4 text-center">
          <p className="text-sm font-semibold text-primary uppercase tracking-widest">Privacy Policy</p>
          <h1 className="text-4xl font-bold tracking-tight">Your Data. Your Rules.</h1>
          <p className="text-lg text-muted-foreground">
            TinTin is built for financial professionals, so confidentiality and security are non-negotiable. This policy explains how we protect your
            information.
          </p>
        </header>

        <div className="space-y-6">
          {sections.map((section) => (
            <section key={section.title} className="rounded-2xl border border-border/60 bg-card/80 p-6 shadow-sm">
              <h2 className="text-2xl font-semibold mb-3">{section.title}</h2>
              <p className="text-muted-foreground leading-relaxed">{section.body}</p>
            </section>
          ))}
        </div>

        <footer className="rounded-2xl border border-primary/30 bg-primary/20 p-6 text-sm text-white">
          <p className="font-medium text-white">Questions about privacy?</p>
          <p className="text-white/80">
            Email <a className="underline" href="mailto:security@tintin.app">security@tintin.app</a> and a member of our compliance team will respond within 1 business day.
          </p>
        </footer>
      </div>
    </div>
  )
}
