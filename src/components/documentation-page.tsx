"use client"

import Link from "next/link"
import { BookOpen, Book, Layers, Sparkles } from "lucide-react"

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

const guides = [
  {
    title: "Getting Started",
    description: "Connect accounts, import data, and configure budgets in under ten minutes.",
    href: "/docs#getting-started",
    icon: Book,
    tone: "primary" as const,
    steps: ["Connect wallets & bank feeds", "Import or create sample data", "Tune workspace preferences"],
  },
  {
    title: "Automation Recipes",
    description: "Trigger alerts, sync spreadsheets, and forward insights to your team.",
    href: "/docs#automation",
    icon: Sparkles,
    tone: "accent" as const,
    steps: ["Budget guardrails", "Daily cash summary", "Recurring variance checks"],
  },
  {
    title: "Reference Library",
    description: "Deep dive into TinTin APIs, data schemas, and design guidelines.",
    href: "/docs#reference",
    icon: Layers,
    tone: "muted" as const,
    steps: ["REST + Webhooks", "Data retention & exports", "Design system tokens"],
  },
]

const toneStyles: Record<
  string,
  {
    badge: string
    card: string
    icon: string
    button: string
    bullet: string
  }
> = {
  primary: {
    badge: "text-primary bg-primary/15 border border-primary/30",
    card: "border border-primary/40 bg-gradient-to-b from-primary/10/ from-primary/5 to-transparent shadow-[0_10px_40px_rgba(16,185,129,0.12)]",
    icon: "bg-primary/15 text-primary",
    button:
      "bg-primary/20 text-primary border border-primary/40 hover:bg-primary/30 hover:text-primary-foreground",
    bullet: "bg-primary",
  },
  accent: {
    badge: "text-emerald-300 bg-emerald-500/10 border border-emerald-400/30",
    card: "border border-emerald-400/30 bg-gradient-to-b from-emerald-500/10 to-transparent shadow-[0_10px_40px_rgba(16,185,129,0.1)]",
    icon: "bg-emerald-500/15 text-emerald-300",
    button:
      "bg-emerald-500/20 text-emerald-100 border border-emerald-400/40 hover:bg-emerald-500/30 hover:text-white",
    bullet: "bg-emerald-300",
  },
  muted: {
    badge: "text-amber-200 bg-amber-500/10 border border-amber-400/30",
    card: "border border-amber-300/30 bg-gradient-to-b from-amber-500/10 to-transparent shadow-[0_10px_40px_rgba(251,191,36,0.08)]",
    icon: "bg-amber-500/15 text-amber-200",
    button:
      "bg-amber-500/20 text-amber-100 border border-amber-400/40 hover:bg-amber-500/30 hover:text-gray-900",
    bullet: "bg-amber-300",
  },
}

export function DocumentationPage() {
  return (
    <div className="p-6 space-y-12">
      <header className="space-y-2">
        <Badge variant="outline" className="border-primary/30 text-primary">
          Product Docs
        </Badge>
        <h1 className="text-3xl font-semibold">Documentation</h1>
        <p className="text-muted-foreground max-w-3xl">
          Browse TinTin knowledge in one place. Every article mirrors the folder structure inside <code className="rounded bg-muted px-1.5 py-0.5">/docs</code>.
        </p>
      </header>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {guides.map((guide) => (
          <Card
            key={guide.title}
            className={cn(
              "relative overflow-hidden rounded-2xl bg-card/80 backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5",
              toneStyles[guide.tone].card,
            )}
          >
            <CardHeader>
              <div className="flex items-center space-x-2">
                <div className={cn("p-2 rounded-lg", toneStyles[guide.tone].icon)}>
                  <guide.icon className="h-5 w-5" />
                </div>
                <CardTitle className="text-lg">{guide.title}</CardTitle>
              </div>
              <CardDescription>{guide.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-1 text-sm text-muted-foreground">
                {guide.steps.map((step, index) => (
                  <li key={index} className="flex items-center">
                    <span
                      className={cn(
                        "w-1.5 h-1.5 rounded-full mr-2 flex-shrink-0",
                        toneStyles[guide.tone].bullet,
                      )}
                    />
                    {step}
                  </li>
                ))}
              </ul>
            </CardContent>
            <CardFooter>
              <Link href={guide.href} className="w-full">
                <Button className={cn("w-full rounded-xl font-semibold", toneStyles[guide.tone].button)}>
                  Explore Guide
                </Button>
              </Link>
            </CardFooter>
          </Card>
        ))}
      </div>

      <section id="getting-started" className="space-y-6 rounded-3xl border border-primary/30 bg-primary/5 p-6">
        <div className="space-y-2">
          <Badge className="bg-primary text-primary-foreground">Guide</Badge>
          <h2 className="text-2xl font-semibold">Getting Started</h2>
          <p className="text-muted-foreground">
            Connect wallets, activate data feeds, and configure your first workspace in under ten minutes.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Card className="border-none bg-background/60">
            <CardHeader>
              <CardTitle>Step-by-step</CardTitle>
              <CardDescription>Follow this sequence once per workspace.</CardDescription>
            </CardHeader>
            <CardContent>
              <ol className="space-y-3 text-sm text-muted-foreground">
                <li>
                  <span className="font-semibold text-foreground">1. Authorize wallet</span> – open the TinTin wallet
                  modal and approve Phantom/Solflare to seed your secure session.
                </li>
                <li>
                  <span className="font-semibold text-foreground">2. Sync bank feeds</span> – add Plaid or CSV imports
                  so accounts populate Accounts + Transactions automatically.
                </li>
                <li>
                  <span className="font-semibold text-foreground">3. Create categories</span> – group spending with our
                  recommended template or import your own hierarchy.
                </li>
                <li>
                  <span className="font-semibold text-foreground">4. Configure budgets</span> – set envelopes and
                  alerts so the dashboard surplus/forecast charts activate.
                </li>
              </ol>
            </CardContent>
          </Card>
          <Card className="border-none bg-background/60">
            <CardHeader>
              <CardTitle>Checklist</CardTitle>
              <CardDescription>Use this before inviting teammates.</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm">
                <li>☑️ Wallet session is active (visible in header)</li>
                <li>☑️ Minimum one account synced and categorized</li>
                <li>☑️ Recurring transactions flagged in Transactions</li>
                <li>☑️ Budget variance notifications toggled on</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </section>

      <section id="automation" className="space-y-6 rounded-3xl border border-emerald-400/40 bg-emerald-500/5 p-6">
        <div className="space-y-2">
          <Badge className="bg-emerald-500/20 text-emerald-100">Recipes</Badge>
          <h2 className="text-2xl font-semibold">Automation Recipes</h2>
          <p className="text-muted-foreground">
            Wire TinTin automations into Slack, Sheets, or on-chain actions to keep finance ops autonomous.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="border border-emerald-400/30 bg-background/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Budget Guardrails</CardTitle>
              <CardDescription>Alert the team when envelopes cross a threshold.</CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground space-y-2">
              <p>Trigger: Daily at 8am</p>
              <p>Condition: Category spend &gt; 80% budget</p>
              <p>Action: Send Slack DM via TinTin webhook</p>
            </CardContent>
          </Card>
          <Card className="border border-emerald-400/30 bg-background/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Cash Pulse</CardTitle>
              <CardDescription>Summaries piped to executives automatically.</CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground space-y-2">
              <p>Trigger: Every weekday at 7am</p>
              <p>Data: Net cash delta + autopay forecast</p>
              <p>Action: Email + Google Sheets append</p>
            </CardContent>
          </Card>
          <Card className="border border-emerald-400/30 bg-background/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Recurring Variance</CardTitle>
              <CardDescription>Flag unexpected autopay spikes.</CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground space-y-2">
              <p>Trigger: After every autopay run</p>
              <p>Condition: Amount deviates &gt; 15% vs median</p>
              <p>Action: Create alert + write to Ops Notion</p>
            </CardContent>
          </Card>
        </div>
      </section>

      <section id="reference" className="space-y-6 rounded-3xl border border-amber-400/30 bg-amber-500/5 p-6">
        <div className="space-y-2">
          <Badge className="bg-amber-500/20 text-amber-900">Reference</Badge>
          <h2 className="text-2xl font-semibold">Reference Library</h2>
          <p className="text-muted-foreground">
            Specs for API access, data exports, and design tokens that power the TinTin platform.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Card className="border-none bg-background/60">
            <CardHeader>
              <CardTitle>API Surface</CardTitle>
              <CardDescription>Base URL: <code>https://api.tintin.app</code></CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div>
                <p className="font-semibold text-foreground">Authentication</p>
                <p className="text-muted-foreground">JWT from wallet auth header (`tintin_wallet_auth`).</p>
              </div>
              <div>
                <p className="font-semibold text-foreground">Key endpoints</p>
                <ul className="list-disc pl-4 text-muted-foreground space-y-1">
                  <li><code>GET /api/transactions</code> – paginated ledger data</li>
                  <li><code>POST /api/autopay-rules</code> – manage automation rules</li>
                  <li><code>GET /api/billing/pro/config</code> – pricing + treasury info</li>
                </ul>
              </div>
            </CardContent>
          </Card>
          <Card className="border-none bg-background/60">
            <CardHeader>
              <CardTitle>Design Tokens</CardTitle>
              <CardDescription>Reference for app + marketing builds.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <p>
                Colors: <code>--tin-forest</code> (#1e382a), <code>--tin-mint</code> (#4ad18c), <code>--tin-gold</code>
                (#f5c26b)
              </p>
              <p>Typography: Satoshi (300–700), fallback to system sans stack.</p>
              <p>Spacing scale: 4px base, 12px radius for cards, 9999px for pill buttons.</p>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  )
}
