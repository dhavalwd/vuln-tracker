"use client"

import { useMemo } from "react"
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart"
import type { Vulnerability, Priority, Status } from "@/lib/types"

const PRIORITY_COLORS: Record<Priority, string> = {
  Critical: "var(--severity-critical)",
  High: "var(--severity-high)",
  Medium: "var(--severity-medium)",
  Low: "var(--severity-low)",
}

const STATUS_COLORS: Record<Status, string> = {
  Open: "var(--status-open)",
  "In Progress": "var(--status-in-progress)",
  Remediated: "var(--status-remediated)",
  Closed: "var(--status-closed)",
}

function countBy<T>(arr: T[], key: (item: T) => string): Record<string, number> {
  const counts: Record<string, number> = {}
  for (const item of arr) {
    const k = key(item)
    counts[k] = (counts[k] || 0) + 1
  }
  return counts
}

export function PriorityChart({ vulnerabilities }: { vulnerabilities: Vulnerability[] }) {
  const data = useMemo(() => {
    const counts = countBy(vulnerabilities, (v) => v.priority)
    return (["Critical", "High", "Medium", "Low"] as Priority[]).map((p) => ({
      name: p,
      count: counts[p] || 0,
      fill: PRIORITY_COLORS[p],
    }))
  }, [vulnerabilities])

  const config = {
    count: { label: "Count" },
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">By Priority</CardTitle>
      </CardHeader>
      <CardContent>
        <ChartContainer config={config} className="h-[220px] w-full">
          <BarChart data={data} layout="vertical" margin={{ left: 8, right: 16, top: 4, bottom: 4 }}>
            <CartesianGrid horizontal={false} strokeDasharray="3 3" />
            <XAxis type="number" allowDecimals={false} fontSize={11} />
            <YAxis type="category" dataKey="name" width={60} fontSize={11} />
            <Tooltip content={<ChartTooltipContent />} />
            <Bar dataKey="count" radius={[0, 4, 4, 0]} maxBarSize={28}>
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.fill} />
              ))}
            </Bar>
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

export function TypeChart({ vulnerabilities }: { vulnerabilities: Vulnerability[] }) {
  const data = useMemo(() => {
    const counts = countBy(vulnerabilities, (v) => v.type)
    const colors = [
      "var(--chart-1)",
      "var(--chart-2)",
      "var(--chart-3)",
      "var(--chart-4)",
      "var(--chart-5)",
      "var(--severity-medium)",
      "var(--status-remediated)",
    ]
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 7)
      .map(([name, count], i) => ({
        name,
        count,
        fill: colors[i % colors.length],
      }))
  }, [vulnerabilities])

  const config = {
    count: { label: "Count" },
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">By Type</CardTitle>
      </CardHeader>
      <CardContent>
        <ChartContainer config={config} className="h-[220px] w-full">
          <PieChart margin={{ top: 4, bottom: 4 }}>
            <Pie
              data={data}
              dataKey="count"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={45}
              outerRadius={80}
              paddingAngle={2}
              strokeWidth={0}
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.fill} />
              ))}
            </Pie>
            <Tooltip content={<ChartTooltipContent />} />
            <Legend
              verticalAlign="bottom"
              iconType="circle"
              iconSize={8}
              wrapperStyle={{ fontSize: "11px" }}
            />
          </PieChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

export function StatusChart({ vulnerabilities }: { vulnerabilities: Vulnerability[] }) {
  const data = useMemo(() => {
    const counts = countBy(vulnerabilities, (v) => v.status)
    return (["Open", "In Progress", "Remediated", "Closed"] as Status[]).map((s) => ({
      name: s,
      count: counts[s] || 0,
      fill: STATUS_COLORS[s],
    }))
  }, [vulnerabilities])

  const config = {
    count: { label: "Count" },
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">By Status</CardTitle>
      </CardHeader>
      <CardContent>
        <ChartContainer config={config} className="h-[220px] w-full">
          <BarChart data={data} margin={{ left: 0, right: 16, top: 4, bottom: 4 }}>
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis dataKey="name" fontSize={11} tickLine={false} />
            <YAxis allowDecimals={false} fontSize={11} />
            <Tooltip content={<ChartTooltipContent />} />
            <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={40}>
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.fill} />
              ))}
            </Bar>
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

export function AppCodeChart({ vulnerabilities }: { vulnerabilities: Vulnerability[] }) {
  const data = useMemo(() => {
    const counts = countBy(vulnerabilities, (v) => v.appCode)
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([name, count]) => ({ name, count }))
  }, [vulnerabilities])

  const config = {
    count: { label: "Count", color: "var(--primary)" },
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">By App Code</CardTitle>
      </CardHeader>
      <CardContent>
        <ChartContainer config={config} className="h-[220px] w-full">
          <BarChart data={data} margin={{ left: 0, right: 16, top: 4, bottom: 4 }}>
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis dataKey="name" fontSize={11} tickLine={false} angle={-20} textAnchor="end" height={40} />
            <YAxis allowDecimals={false} fontSize={11} />
            <Tooltip content={<ChartTooltipContent />} />
            <Bar dataKey="count" fill="var(--primary)" radius={[4, 4, 0, 0]} maxBarSize={40} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
