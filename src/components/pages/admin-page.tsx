"use client"

import { useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Progress } from "@/components/ui/progress"
import {
  AlertTriangle,
  CheckCircle2,
  ShieldCheck,
  TrendingUp,
  UserPlus,
} from "lucide-react"

interface AdminMetric {
  id: string
  label: string
  value: string
  delta: string
  trend: "up" | "down"
}

interface ApprovalRequest {
  id: string
  user: string
  plan: string
  risk: "low" | "medium" | "high"
  submittedAt: string
  status: "pending" | "review" | "approved"
}

interface IncidentReport {
  id: string
  title: string
  severity: "low" | "moderate" | "high"
  owner: string
  updatedAt: string
  status: "investigating" | "mitigated" | "monitoring"
}

interface ComplianceItem {
  id: string
  name: string
  progress: number
  due: string
  owner: string
}

interface AuditEntry {
  id: string
  actor: string
  action: string
  target: string
  timestamp: string
}

const metrics: AdminMetric[] = [
  { id: "1", label: "Active Orgs", value: "312", delta: "+18%", trend: "up" },
  { id: "2", label: "Pending Approvals", value: "24", delta: "-6%", trend: "down" },
  { id: "3", label: "Compliance Tasks", value: "12", delta: "+4", trend: "up" },
  { id: "4", label: "Open Incidents", value: "3", delta: "0", trend: "down" },
]

const approvalQueue: ApprovalRequest[] = [
  { id: "REQ-8821", user: "Catalyst Capital", plan: "Enterprise", risk: "high", submittedAt: "14m ago", status: "pending" },
  { id: "REQ-8818", user: "Aurora Ventures", plan: "Family", risk: "medium", submittedAt: "1h ago", status: "review" },
  { id: "REQ-8812", user: "Sol Meridian", plan: "Corporate", risk: "low", submittedAt: "2h ago", status: "approved" },
]

const incidents: IncidentReport[] = [
  { id: "INC-493", title: "Ledger sync delay", severity: "moderate", owner: "Infra", updatedAt: "8m ago", status: "investigating" },
  { id: "INC-489", title: "Budget API throttling", severity: "high", owner: "Platform", updatedAt: "27m ago", status: "mitigated" },
  { id: "INC-476", title: "Analytics export timeout", severity: "low", owner: "Data", updatedAt: "1h ago", status: "monitoring" },
]

const compliance: ComplianceItem[] = [
  { id: "CMP-123", name: "SOC 2 quarterly review", progress: 72, due: "Feb 18", owner: "Security" },
  { id: "CMP-128", name: "KYC refresh cohort", progress: 54, due: "Mar 02", owner: "Ops" },
  { id: "CMP-131", name: "Payments reconciliation", progress: 88, due: "Jan 28", owner: "Finance" },
]

const auditLog: AuditEntry[] = [
  { id: "AUD-9012", actor: "Alex R.", action: "Updated", target: "Risk policy tiers", timestamp: "Today • 12:14" },
  { id: "AUD-9004", actor: "Morgan T.", action: "Granted", target: "Admin access to Ava L.", timestamp: "Today • 09:42" },
  { id: "AUD-8997", actor: "Sage Q.", action: "Revoked", target: "Export permission from Orbit Labs", timestamp: "Yesterday" },
]

export function AdminPage() {
  const highRiskApprovals = useMemo(
    () => approvalQueue.filter((approval) => approval.risk === "high").length,
    []
  )

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-4 rounded-3xl border border-border/40 bg-gradient-to-br from-background via-background to-muted/40 p-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">Control Tower</p>
          <h1 className="text-3xl font-semibold tracking-tight">Admin Console</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Monitor organizations, approvals, and compliance workflows in one place.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" className="h-10 rounded-full">Download report</Button>
          <Button className="h-10 rounded-full">Create announcement</Button>
        </div>
      </header>

      <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {metrics.map((metric) => (
          <Card key={metric.id} className="rounded-2xl border-border/50">
            <CardHeader className="pb-2">
              <p className="text-sm text-muted-foreground">{metric.label}</p>
              <CardTitle className="text-3xl font-semibold">{metric.value}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="inline-flex items-center gap-2 text-sm">
                <Badge variant={metric.trend === "up" ? "default" : "secondary"} className="rounded-full">
                  {metric.delta}
                </Badge>
                <span className="text-muted-foreground">vs last week</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </section>

      <section className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <Card className="rounded-3xl border-border/50">
          <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Approval queue</CardTitle>
              <p className="text-sm text-muted-foreground">{highRiskApprovals} high-risk reviews awaiting action</p>
            </div>
            <Button variant="secondary" size="sm" className="rounded-full">Review all</Button>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Request</TableHead>
                  <TableHead>Plan</TableHead>
                  <TableHead>Risk</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Submitted</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {approvalQueue.map((request) => (
                  <TableRow key={request.id}>
                    <TableCell>
                      <div className="font-medium">{request.user}</div>
                      <p className="text-xs text-muted-foreground">{request.id}</p>
                    </TableCell>
                    <TableCell>{request.plan}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          request.risk === "high" ? "destructive" : request.risk === "medium" ? "default" : "secondary"
                        }
                        className="rounded-full"
                      >
                        {request.risk.toUpperCase()}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="inline-flex items-center gap-2 text-sm">
                        {request.status === "approved" ? <CheckCircle2 className="h-4 w-4 text-green-500" /> : null}
                        <span className="capitalize">{request.status}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right text-sm text-muted-foreground">{request.submittedAt}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card className="rounded-3xl border-border/50">
          <CardHeader>
            <CardTitle>Compliance runway</CardTitle>
            <p className="text-sm text-muted-foreground">Track ownership and deadlines</p>
          </CardHeader>
          <CardContent className="space-y-5">
            {compliance.map((item) => (
              <div key={item.id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{item.name}</p>
                    <p className="text-xs text-muted-foreground">Due {item.due} • {item.owner}</p>
                  </div>
                  <span className="text-sm font-semibold">{item.progress}%</span>
                </div>
                <Progress value={item.progress} className="h-2 rounded-full" />
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <Card className="rounded-3xl border-border/50">
          <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Live incidents</CardTitle>
              <p className="text-sm text-muted-foreground">Real-time status from operations</p>
            </div>
            <Tabs defaultValue="active" className="w-full sm:w-auto">
              <TabsList className="w-full sm:w-auto">
                <TabsTrigger value="active" className="flex-1">Active</TabsTrigger>
                <TabsTrigger value="history" className="flex-1">History</TabsTrigger>
              </TabsList>
              <TabsContent value="active" className="mt-4">
                <div className="space-y-4">
                  {incidents.map((incident) => (
                    <div key={incident.id} className="rounded-2xl border border-border/50 p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <Badge
                              variant={
                                incident.severity === "high"
                                  ? "destructive"
                                  : incident.severity === "moderate"
                                  ? "default"
                                  : "secondary"
                              }
                              className="rounded-full"
                            >
                              {incident.severity}
                            </Badge>
                            <p className="font-medium">{incident.title}</p>
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">
                            Owned by {incident.owner} • Updated {incident.updatedAt}
                          </p>
                        </div>
                        <Badge variant="outline" className="rounded-full capitalize">
                          {incident.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </TabsContent>
              <TabsContent value="history" className="mt-4 text-sm text-muted-foreground">
                Historic data will sync once analytics ingestion completes.
              </TabsContent>
            </Tabs>
          </CardHeader>
        </Card>

        <Card className="rounded-3xl border-border/50">
          <CardHeader>
            <CardTitle>Audit log</CardTitle>
            <p className="text-sm text-muted-foreground">Last 24h of privileged events</p>
          </CardHeader>
          <CardContent className="space-y-4">
            {auditLog.map((entry) => (
              <div key={entry.id} className="flex items-start justify-between rounded-2xl border border-border/40 p-4">
                <div>
                  <p className="font-medium">{entry.actor}</p>
                  <p className="text-sm text-muted-foreground">{entry.action} {entry.target}</p>
                </div>
                <span className="text-xs text-muted-foreground">{entry.timestamp}</span>
              </div>
            ))}
            <Button variant="ghost" className="w-full rounded-full">View full log</Button>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <Card className="rounded-3xl border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserPlus className="h-4 w-4" />
              Quick actions
            </CardTitle>
            <p className="text-sm text-muted-foreground">Launch the most common admin workflows</p>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button variant="secondary" className="w-full rounded-2xl justify-between">
              Invite admin delegate
              <CheckCircle2 className="h-4 w-4" />
            </Button>
            <Button variant="outline" className="w-full rounded-2xl justify-between">
              Configure access policy
              <ShieldCheck className="h-4 w-4" />
            </Button>
            <Button variant="outline" className="w-full rounded-2xl justify-between">
              Publish maintenance window
              <TrendingUp className="h-4 w-4" />
            </Button>
          </CardContent>
        </Card>

        <Card className="rounded-3xl border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              Risk posture
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">Overall exposure</p>
              <div className="mt-2 text-3xl font-semibold">72%</div>
              <p className="text-xs text-muted-foreground">+3% vs last week</p>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>Data residency</span>
                <span className="font-medium">Low</span>
              </div>
              <Progress value={24} className="h-2 rounded-full" />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>Operational uptime</span>
                <span className="font-medium">Medium</span>
              </div>
              <Progress value={58} className="h-2 rounded-full" />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>Access control</span>
                <span className="font-medium">Elevated</span>
              </div>
              <Progress value={84} className="h-2 rounded-full" />
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-3xl border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Plan distribution
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              { label: "Family", count: 148, color: "bg-primary/20" },
              { label: "Corporate", count: 92, color: "bg-emerald-200/60" },
              { label: "Enterprise", count: 46, color: "bg-amber-200/60" },
            ].map((plan) => (
              <div key={plan.label} className="rounded-2xl border border-border/40 p-3">
                <div className="flex items-center justify-between">
                  <span className="font-medium">{plan.label}</span>
                  <span className="text-sm text-muted-foreground">{plan.count} orgs</span>
                </div>
                <div className="mt-2 h-2 rounded-full bg-muted">
                  <div className={`h-full rounded-full ${plan.color}`} style={{ width: `${Math.min(plan.count / 2, 100)}%` }} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>
    </div>
  )
}
