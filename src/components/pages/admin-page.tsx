"use client"

import { useMemo, useState } from "react"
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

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

const metrics: AdminMetric[] = []

const approvalQueue: ApprovalRequest[] = []

const incidents: IncidentReport[] = []

const compliance: ComplianceItem[] = []

const auditLog: AuditEntry[] = []

export function AdminPage() {
  const [isDownloadOpen, setIsDownloadOpen] = useState(false)
  const [isAnnouncementOpen, setIsAnnouncementOpen] = useState(false)
  const highRiskApprovals = useMemo(
    () => approvalQueue.filter((approval) => approval.risk === "high").length,
    []
  )

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-4 rounded-xl border border-border/40 bg-gradient-to-br from-background via-background to-muted/40 p-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">Control Tower</p>
          <h1 className="text-3xl font-semibold tracking-tight">Admin Console</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Monitor organizations, approvals, and compliance workflows in one place.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" className="h-10 rounded-lg" onClick={() => setIsDownloadOpen(true)}>Download report</Button>
          <Button className="h-10 rounded-lg" onClick={() => setIsAnnouncementOpen(true)}>Create announcement</Button>
        </div>
      </header>

      <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {metrics.map((metric) => (
          <Card key={metric.id} className="rounded-lg border-border/50">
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
        <Card className="rounded-xl border-border/50">
          <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Approval queue</CardTitle>
              <p className="text-sm text-muted-foreground">{highRiskApprovals} high-risk reviews awaiting action</p>
            </div>
            <Button variant="secondary" size="sm" className="rounded-md">Review all</Button>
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

        <Card className="rounded-xl border-border/50">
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
        <Card className="rounded-xl border-border/50">
          <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Live incidents</CardTitle>
              <p className="text-sm text-muted-foreground">Real-time status from operations</p>
            </div>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            {incidents.length === 0 ? "No incidents to display." : null}
          </CardContent>
        </Card>

        <Card className="rounded-xl border-border/50">
          <CardHeader>
            <CardTitle>Audit log</CardTitle>
            <p className="text-sm text-muted-foreground">Last 24h of privileged events</p>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            {auditLog.length === 0 ? "No audit events available." : null}
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <Card className="rounded-xl border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserPlus className="h-4 w-4" />
              Quick actions
            </CardTitle>
            <p className="text-sm text-muted-foreground">Launch the most common admin workflows</p>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            No quick actions configured yet.
          </CardContent>
        </Card>

        <Card className="rounded-xl border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              Risk posture
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            No risk posture data available.
          </CardContent>
        </Card>

        <Card className="rounded-xl border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Plan distribution
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            No plan distribution data available.
          </CardContent>
        </Card>
      </section>

      <Dialog open={isDownloadOpen} onOpenChange={setIsDownloadOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Download report</DialogTitle>
            <DialogDescription>Select the report format and time range.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 text-sm text-muted-foreground">
            <p>Coming soon: export CSV/PDF with filters for approvals, incidents, and compliance tasks.</p>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setIsDownloadOpen(false)}>Close</Button>
              <Button disabled>Download</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={isAnnouncementOpen} onOpenChange={setIsAnnouncementOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create announcement</DialogTitle>
            <DialogDescription>Draft a quick announcement to share with org admins.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <input
              className="w-full rounded-md border border-border/60 bg-background p-2 text-sm"
              placeholder="Title"
              disabled
            />
            <textarea
              className="w-full rounded-md border border-border/60 bg-background p-2 text-sm min-h-[120px]"
              placeholder="Message"
              disabled
            />
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setIsAnnouncementOpen(false)}>Cancel</Button>
              <Button disabled>Send</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
