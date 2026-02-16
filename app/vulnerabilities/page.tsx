"use client"

import { useVulnerabilities } from "@/lib/store"
import { DataTable } from "@/components/vulnerabilities/data-table"
import { UploadDialog } from "@/components/vulnerabilities/upload-dialog"
import { Button } from "@/components/ui/button"
import { Trash2 } from "lucide-react"
import { toast } from "sonner"

export default function VulnerabilitiesPage() {
  const { vulnerabilities, clearAll } = useVulnerabilities()

  const handleClearAll = () => {
    if (vulnerabilities.length === 0) return
    clearAll()
    toast.success("All vulnerabilities cleared")
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-semibold text-foreground tracking-tight text-balance">
            Vulnerabilities
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {vulnerabilities.length} total items tracked
          </p>
        </div>
        <div className="flex items-center gap-2">
          {vulnerabilities.length > 0 && (
            <Button variant="outline" size="sm" onClick={handleClearAll} className="text-muted-foreground">
              <Trash2 className="h-3.5 w-3.5" />
              Clear All
            </Button>
          )}
          <UploadDialog />
        </div>
      </div>

      <DataTable />
    </div>
  )
}
