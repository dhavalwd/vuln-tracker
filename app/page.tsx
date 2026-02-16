"use client"

import { useVulnerabilities } from "@/lib/store"
import { KPICards } from "@/components/dashboard/kpi-cards"
import { PriorityChart, TypeChart, StatusChart, AppCodeChart } from "@/components/dashboard/charts"
import { ShieldAlert } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function DashboardPage() {
  const { vulnerabilities } = useVulnerabilities()
  const isEmpty = vulnerabilities.length === 0

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground tracking-tight text-balance">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Overview of your vulnerability landscape
          </p>
        </div>
        {isEmpty && (
          <Button asChild size="sm">
            <Link href="/vulnerabilities">
              <ShieldAlert className="h-4 w-4" />
              Upload Vulnerabilities
            </Link>
          </Button>
        )}
      </div>

      {isEmpty ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted mb-4">
            <ShieldAlert className="h-8 w-8 text-muted-foreground" />
          </div>
          <h2 className="text-lg font-medium text-foreground">No vulnerabilities yet</h2>
          <p className="text-sm text-muted-foreground mt-1 max-w-sm">
            Upload a CSV file on the Vulnerabilities page to get started with your security dashboard.
          </p>
        </div>
      ) : (
        <>
          <KPICards vulnerabilities={vulnerabilities} />
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <PriorityChart vulnerabilities={vulnerabilities} />
            <TypeChart vulnerabilities={vulnerabilities} />
            <StatusChart vulnerabilities={vulnerabilities} />
            <AppCodeChart vulnerabilities={vulnerabilities} />
          </div>
        </>
      )}
    </div>
  )
}
