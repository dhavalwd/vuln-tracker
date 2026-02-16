"use client"

import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { Priority, Status } from "@/lib/types"

const priorityStyles: Record<Priority, string> = {
  Critical: "bg-severity-critical-bg text-severity-critical border-severity-critical/20",
  High: "bg-severity-high-bg text-severity-high border-severity-high/20",
  Medium: "bg-severity-medium-bg text-severity-medium border-severity-medium/20",
  Low: "bg-severity-low-bg text-severity-low border-severity-low/20",
}

const statusStyles: Record<Status, string> = {
  Open: "bg-status-open-bg text-status-open border-status-open/20",
  "In Progress": "bg-status-in-progress-bg text-status-in-progress border-status-in-progress/20",
  Remediated: "bg-status-remediated-bg text-status-remediated border-status-remediated/20",
  Closed: "bg-status-closed-bg text-status-closed border-status-closed/20",
}

export function PriorityBadge({ priority }: { priority: Priority }) {
  return (
    <Badge variant="outline" className={cn("text-[11px] font-semibold", priorityStyles[priority])}>
      {priority}
    </Badge>
  )
}

export function StatusBadge({ status }: { status: Status }) {
  return (
    <Badge variant="outline" className={cn("text-[11px] font-semibold", statusStyles[status])}>
      {status}
    </Badge>
  )
}
