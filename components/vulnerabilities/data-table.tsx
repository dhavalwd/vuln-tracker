"use client"

import { useState, useMemo } from "react"
import { format, parseISO } from "date-fns"
import {
  MoreHorizontal,
  ArrowUpDown,
  Search,
  Trash2,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { PriorityBadge, StatusBadge } from "./status-badge"
import { useVulnerabilities } from "@/lib/store"
import { PRIORITIES, STATUSES, STATUS_TRANSITIONS } from "@/lib/types"
import type { Vulnerability, Priority, Status } from "@/lib/types"

type SortField = "title" | "priority" | "status" | "fixByDate" | "type" | "appCode"
type SortDir = "asc" | "desc"

const PRIORITY_ORDER: Record<Priority, number> = {
  Critical: 0,
  High: 1,
  Medium: 2,
  Low: 3,
}

const STATUS_ORDER: Record<Status, number> = {
  Open: 0,
  "In Progress": 1,
  Remediated: 2,
  Closed: 3,
}

const PAGE_SIZE = 15

export function DataTable() {
  const { vulnerabilities, updateStatus, deleteVulnerability } = useVulnerabilities()
  const [search, setSearch] = useState("")
  const [priorityFilter, setPriorityFilter] = useState<string>("all")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [typeFilter, setTypeFilter] = useState<string>("all")
  const [sortField, setSortField] = useState<SortField>("priority")
  const [sortDir, setSortDir] = useState<SortDir>("asc")
  const [page, setPage] = useState(0)

  const uniqueTypes = useMemo(() => {
    const types = new Set(vulnerabilities.map((v) => v.type))
    return Array.from(types).sort()
  }, [vulnerabilities])

  const filtered = useMemo(() => {
    let items = [...vulnerabilities]

    if (search) {
      const lower = search.toLowerCase()
      items = items.filter(
        (v) =>
          v.title.toLowerCase().includes(lower) ||
          v.appCode.toLowerCase().includes(lower) ||
          v.location.toLowerCase().includes(lower) ||
          v.type.toLowerCase().includes(lower)
      )
    }

    if (priorityFilter !== "all") {
      items = items.filter((v) => v.priority === priorityFilter)
    }

    if (statusFilter !== "all") {
      items = items.filter((v) => v.status === statusFilter)
    }

    if (typeFilter !== "all") {
      items = items.filter((v) => v.type === typeFilter)
    }

    // Sort
    items.sort((a, b) => {
      let cmp = 0
      switch (sortField) {
        case "priority":
          cmp = PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]
          break
        case "status":
          cmp = STATUS_ORDER[a.status] - STATUS_ORDER[b.status]
          break
        case "fixByDate":
          cmp = (a.fixByDate || "9999").localeCompare(b.fixByDate || "9999")
          break
        default:
          cmp = (a[sortField] || "").localeCompare(b[sortField] || "")
      }
      return sortDir === "asc" ? cmp : -cmp
    })

    return items
  }, [vulnerabilities, search, priorityFilter, statusFilter, typeFilter, sortField, sortDir])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const paged = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"))
    } else {
      setSortField(field)
      setSortDir("asc")
    }
  }

  const activeFilters = [
    priorityFilter !== "all" ? priorityFilter : null,
    statusFilter !== "all" ? statusFilter : null,
    typeFilter !== "all" ? typeFilter : null,
    search ? `"${search}"` : null,
  ].filter(Boolean)

  const clearAllFilters = () => {
    setSearch("")
    setPriorityFilter("all")
    setStatusFilter("all")
    setTypeFilter("all")
    setPage(0)
  }

  function formatDate(dateStr: string) {
    if (!dateStr) return "--"
    try {
      return format(parseISO(dateStr), "MMM d, yyyy")
    } catch {
      return dateStr
    }
  }

  function SortButton({ field, children }: { field: SortField; children: React.ReactNode }) {
    return (
      <button
        className="flex items-center gap-1 hover:text-foreground transition-colors"
        onClick={() => handleSort(field)}
      >
        {children}
        <ArrowUpDown className="h-3 w-3" />
      </button>
    )
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:flex-wrap">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search title, app code, location..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(0)
            }}
            className="pl-8 h-8 text-sm"
          />
        </div>

        <Select
          value={priorityFilter}
          onValueChange={(val) => {
            setPriorityFilter(val)
            setPage(0)
          }}
        >
          <SelectTrigger className="h-8 text-xs w-[130px]" size="sm">
            <SelectValue placeholder="Priority" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Priorities</SelectItem>
            {PRIORITIES.map((p) => (
              <SelectItem key={p} value={p}>
                {p}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={statusFilter}
          onValueChange={(val) => {
            setStatusFilter(val)
            setPage(0)
          }}
        >
          <SelectTrigger className="h-8 text-xs w-[130px]" size="sm">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            {STATUSES.map((s) => (
              <SelectItem key={s} value={s}>
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={typeFilter}
          onValueChange={(val) => {
            setTypeFilter(val)
            setPage(0)
          }}
        >
          <SelectTrigger className="h-8 text-xs w-[140px]" size="sm">
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            {uniqueTypes.map((t) => (
              <SelectItem key={t} value={t}>
                {t}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {activeFilters.length > 0 && (
          <Button variant="ghost" size="sm" onClick={clearAllFilters} className="h-8 text-xs gap-1 text-muted-foreground">
            <X className="h-3 w-3" />
            Clear filters
          </Button>
        )}
      </div>

      {/* Results count */}
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">
          {filtered.length} {filtered.length === 1 ? "vulnerability" : "vulnerabilities"}
          {activeFilters.length > 0 && " (filtered)"}
        </p>
      </div>

      {/* Table */}
      <div className="rounded-lg border border-border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40 hover:bg-muted/40">
              <TableHead className="text-xs">
                <SortButton field="title">Title</SortButton>
              </TableHead>
              <TableHead className="text-xs">
                <SortButton field="type">Type</SortButton>
              </TableHead>
              <TableHead className="text-xs">
                <SortButton field="appCode">App Code</SortButton>
              </TableHead>
              <TableHead className="text-xs">
                <SortButton field="priority">Priority</SortButton>
              </TableHead>
              <TableHead className="text-xs">
                <SortButton field="status">Status</SortButton>
              </TableHead>
              <TableHead className="text-xs">
                <SortButton field="fixByDate">Fix By</SortButton>
              </TableHead>
              <TableHead className="text-xs">Location</TableHead>
              <TableHead className="text-xs w-10">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paged.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="h-24 text-center text-sm text-muted-foreground">
                  {vulnerabilities.length === 0
                    ? "No vulnerabilities uploaded yet. Click Upload CSV to get started."
                    : "No results match your filters."}
                </TableCell>
              </TableRow>
            ) : (
              paged.map((vuln) => {
                const isOverdue =
                  vuln.fixByDate &&
                  vuln.status !== "Closed" &&
                  new Date(vuln.fixByDate) < new Date()
                const transitions = STATUS_TRANSITIONS[vuln.status]

                return (
                  <TableRow key={vuln.id}>
                    <TableCell className="text-sm font-medium max-w-[200px] truncate">
                      {vuln.title}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{vuln.type}</TableCell>
                    <TableCell>
                      <span className="inline-flex items-center rounded-md bg-muted px-1.5 py-0.5 text-xs font-mono font-medium text-foreground">
                        {vuln.appCode}
                      </span>
                    </TableCell>
                    <TableCell>
                      <PriorityBadge priority={vuln.priority} />
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={vuln.status} />
                    </TableCell>
                    <TableCell
                      className={`text-sm ${
                        isOverdue ? "text-severity-critical font-medium" : "text-muted-foreground"
                      }`}
                    >
                      {formatDate(vuln.fixByDate)}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground max-w-[150px] truncate">
                      {vuln.location || "--"}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
                            <MoreHorizontal className="h-4 w-4" />
                            <span className="sr-only">Open menu</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel className="text-xs">Change Status</DropdownMenuLabel>
                          {transitions.map((nextStatus) => (
                            <DropdownMenuItem
                              key={nextStatus}
                              onClick={() => updateStatus(vuln.id, nextStatus)}
                              className="text-xs"
                            >
                              Move to {nextStatus}
                            </DropdownMenuItem>
                          ))}
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            variant="destructive"
                            onClick={() => deleteVulnerability(vuln.id)}
                            className="text-xs"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-xs text-muted-foreground">
            Page {page + 1} of {totalPages}
          </p>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="sm"
              className="h-7 w-7 p-0"
              disabled={page === 0}
              onClick={() => setPage((p) => p - 1)}
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span className="sr-only">Previous page</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="h-7 w-7 p-0"
              disabled={page >= totalPages - 1}
              onClick={() => setPage((p) => p + 1)}
            >
              <ChevronRight className="h-3.5 w-3.5" />
              <span className="sr-only">Next page</span>
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
