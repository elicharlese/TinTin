import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "TinTin Terms of Service",
  description: "Terms and conditions for using TinTin.",
}

const sections = [
  {
    title: "Using TinTin",
    body:
      "By accessing TinTin, you agree to use the product responsibly, comply with all applicable laws, and avoid attempts to disrupt, reverse engineer, or misuse the service.",
  },
  {
    title: "Accounts & Security",
    body:
      "You are responsible for maintaining the security of your account and wallet connections. Notify us immediately if you suspect unauthorized access.",
  },
  {
    title: "Billing & Pro",
    body:
      "If you purchase TinTin Pro, you authorize applicable charges and understand that premium features may require on-chain verification or billing configuration depending on your environment.",
  },
]

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-background/70">
      <div className="container mx-auto max-w-4xl px-4 py-16 space-y-10">
        <header className="space-y-4 text-center">
          <p className="text-sm font-semibold text-primary uppercase tracking-widest">Terms of Service</p>
          <h1 className="text-4xl font-bold tracking-tight">Clear Terms. Transparent Product.</h1>
          <p className="text-lg text-muted-foreground">
            These terms describe how you can use TinTin and what you can expect from us.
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

        <footer className="rounded-2xl border border-border/60 bg-card/60 p-6 text-sm text-muted-foreground">
          <p>
            Need clarification? Email <a className="underline" href="mailto:legal@tintin.app">legal@tintin.app</a>.
          </p>
        </footer>
      </div>
    </div>
  )
}
