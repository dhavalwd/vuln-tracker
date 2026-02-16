"use client"

import { useMemo } from "react"
import { ShieldAlert, AlertTriangle, Clock, CheckCircle2 } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import type { Vulnerability } from "@/lib/types"

type KPICardProps = {
  title: string
  value: number
  subtitle: string
  icon: React.ReactNode
  accentClass: string
}

function KPICard({ title, value, subtitle, icon, accentClass }: KPICardProps) {
  return (
    <Card className="relative overflow-hidden">
      <CardContent className="flex items-center gap-4 p-5">
        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ${accentClass}`}>
          {icon}
        </div>
        <div className="flex flex-col gap-0.5 min-w-0">
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{title}</span>
          <span className="text-2xl font-bold text-card-foreground tabular-nums leading-tight">{value}</span>
          <span className="text-xs text-muted-foreground truncate">{subtitle}</span>
        </div>
      </CardContent>
    </Card>
  )
}

export function KPICards({ vulnerabilities }: { vulnerabilities: Vulnerability[] }) {
  const stats = useMemo(() => {
    const total = vulnerabilities.length
    const criticalHigh = vulnerabilities.filter(
      (v) => (v.priority === "Critical" || v.priority === "High") && v.status !== "Closed"
    ).length
    const now = new Date()
    const overdue = vulnerabilities.filter((v) => {
      if (v.status === "Closed" || !v.fixByDate) return false
      return new Date(v.fixByDate) < now
    }).length
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    const closedThisMonth = vulnerabilities.filter((v) => {
      if (v.status !== "Closed") return false
      return new Date(v.updatedAt) >= thisMonth
    }).length

    return { total, criticalHigh, overdue, closedThisMonth }
  }, [vulnerabilities])

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <KPICard
        title="Total Vulns"
        value={stats.total}
        subtitle="All tracked vulnerabilities"
        icon={<ShieldAlert className="h-5 w-5 text-primary" />}
        accentClass="bg-primary/10"
      />
      <KPICard
        title="Critical / High"
        value={stats.criticalHigh}
        subtitle="Open critical & high items"
        icon={<AlertTriangle className="h-5 w-5 text-severity-critical" />}
        accentClass="bg-severity-critical-bg"
      />
      <KPICard
        title="Overdue"
        value={stats.overdue}
        subtitle="Past fix-by date"
        icon={<Clock className="h-5 w-5 text-severity-high" />}
        accentClass="bg-severity-high-bg"
      />
      <KPICard
        title="Closed (Month)"
        value={stats.closedThisMonth}
        subtitle="Resolved this month"
        icon={<CheckCircle2 className="h-5 w-5 text-status-closed" />}
        accentClass="bg-status-closed-bg"
      />
    </div>
  )
}
