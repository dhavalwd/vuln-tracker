"use client"

import { useState, useCallback, useRef } from "react"
import { Upload, FileSpreadsheet, ArrowRight, RotateCcw, Check } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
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
import { useVulnerabilities } from "@/lib/store"
import { getSavedMapping, saveMapping } from "@/lib/store"
import { parseCSV, mapCSVToVulnerabilities } from "@/lib/csv-parser"
import type { ParsedCSV } from "@/lib/csv-parser"
import { VULNERABILITY_FIELDS } from "@/lib/types"
import type { ColumnMapping } from "@/lib/types"

type Step = "upload" | "map" | "preview"

const EMPTY_MAPPING: ColumnMapping = {
  title: "",
  type: "",
  appCode: "",
  priority: "",
  fixByDate: "",
  location: "",
  description: "",
}

export function UploadDialog() {
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState<Step>("upload")
  const [parsedCSV, setParsedCSV] = useState<ParsedCSV | null>(null)
  const [mapping, setMapping] = useState<ColumnMapping>(EMPTY_MAPPING)
  const [fileName, setFileName] = useState("")
  const [rememberMapping, setRememberMapping] = useState(true)
  const [usingSavedMapping, setUsingSavedMapping] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { addVulnerabilities } = useVulnerabilities()

  const reset = useCallback(() => {
    setStep("upload")
    setParsedCSV(null)
    setMapping(EMPTY_MAPPING)
    setFileName("")
    setUsingSavedMapping(false)
  }, [])

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (!file) return

      setFileName(file.name)

      const reader = new FileReader()
      reader.onload = (event) => {
        const text = event.target?.result as string
        const parsed = parseCSV(text)

        if (parsed.headers.length === 0) {
          toast.error("Could not parse the CSV file. Please check the format.")
          return
        }

        setParsedCSV(parsed)

        // Check for saved mapping
        const saved = getSavedMapping()
        if (saved) {
          // Validate saved mapping against current headers
          const isValid = Object.values(saved).every(
            (col) => col === "" || parsed.headers.includes(col)
          )
          if (isValid) {
            setMapping(saved)
            setUsingSavedMapping(true)
            setStep("preview")
            return
          }
        }

        // Auto-detect columns by fuzzy matching
        const autoMapping = { ...EMPTY_MAPPING }
        for (const field of VULNERABILITY_FIELDS) {
          const match = parsed.headers.find((h) => {
            const lower = h.toLowerCase()
            const fieldLower = field.label.toLowerCase()
            const keyLower = field.key.toLowerCase()
            return (
              lower === fieldLower ||
              lower === keyLower ||
              lower.includes(keyLower) ||
              lower.includes(fieldLower.split(" ")[0])
            )
          })
          if (match) {
            autoMapping[field.key] = match
          }
        }
        setMapping(autoMapping)
        setStep("map")
      }
      reader.readAsText(file)

      // Reset file input for re-selection
      e.target.value = ""
    },
    []
  )

  const handleMappingChange = (field: keyof ColumnMapping, value: string) => {
    setMapping((prev) => ({ ...prev, [field]: value === "__none__" ? "" : value }))
  }

  const canProceed = mapping.title !== "" && mapping.type !== "" && mapping.appCode !== "" && mapping.priority !== ""

  const handleImport = () => {
    if (!parsedCSV) return

    if (rememberMapping) {
      saveMapping(mapping)
    }

    const vulns = mapCSVToVulnerabilities(parsedCSV, mapping)
    addVulnerabilities(vulns)
    toast.success(`Imported ${vulns.length} vulnerabilities`)
    setOpen(false)
    reset()
  }

  const previewVulns = parsedCSV ? mapCSVToVulnerabilities(parsedCSV, mapping).slice(0, 5) : []

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        setOpen(isOpen)
        if (!isOpen) reset()
      }}
    >
      <DialogTrigger asChild>
        <Button size="sm">
          <Upload className="h-4 w-4" />
          Upload CSV
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {step === "upload" && "Upload Vulnerability Data"}
            {step === "map" && "Map Columns"}
            {step === "preview" && "Preview Import"}
          </DialogTitle>
          <DialogDescription>
            {step === "upload" && "Select a CSV file containing your vulnerability data."}
            {step === "map" && "Match your CSV columns to the vulnerability fields below."}
            {step === "preview" && `Importing ${parsedCSV?.rows.length || 0} rows from ${fileName}`}
          </DialogDescription>
        </DialogHeader>

        {step === "upload" && (
          <div
            className="flex flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed border-border p-10 cursor-pointer transition-colors hover:border-primary/40 hover:bg-accent/50"
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault()
              e.stopPropagation()
            }}
            onDrop={(e) => {
              e.preventDefault()
              e.stopPropagation()
              const file = e.dataTransfer.files?.[0]
              if (file) {
                const fakeEvent = {
                  target: { files: [file] },
                } as unknown as React.ChangeEvent<HTMLInputElement>
                handleFileChange(fakeEvent)
              }
            }}
            role="button"
            tabIndex={0}
            aria-label="Upload CSV file"
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                fileInputRef.current?.click()
              }
            }}
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
              <FileSpreadsheet className="h-6 w-6 text-muted-foreground" />
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-foreground">
                Drop your CSV file here or click to browse
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Supports .csv files
              </p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              className="hidden"
              onChange={handleFileChange}
            />
          </div>
        )}

        {step === "map" && parsedCSV && (
          <div className="space-y-4">
            <div className="rounded-lg border border-border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="text-xs">Field</TableHead>
                    <TableHead className="text-xs w-8" />
                    <TableHead className="text-xs">CSV Column</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {VULNERABILITY_FIELDS.map((field) => (
                    <TableRow key={field.key}>
                      <TableCell className="py-2">
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm font-medium text-foreground">
                            {field.label}
                          </span>
                          {field.required && (
                            <span className="text-[10px] text-severity-critical font-medium">
                              Required
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="py-2">
                        <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                      </TableCell>
                      <TableCell className="py-2">
                        <Select
                          value={mapping[field.key] || "__none__"}
                          onValueChange={(val) => handleMappingChange(field.key, val)}
                        >
                          <SelectTrigger className="h-8 text-xs w-full">
                            <SelectValue placeholder="Select column..." />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="__none__">
                              <span className="text-muted-foreground">-- Skip --</span>
                            </SelectItem>
                            {parsedCSV.headers.map((header) => (
                              <SelectItem key={header} value={header}>
                                {header}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <div className="flex items-center gap-2">
              <label className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMapping}
                  onChange={(e) => setRememberMapping(e.target.checked)}
                  className="rounded border-input"
                />
                Remember this column mapping for next upload
              </label>
            </div>

            <DialogFooter>
              <Button variant="outline" size="sm" onClick={reset}>
                Back
              </Button>
              <Button
                size="sm"
                disabled={!canProceed}
                onClick={() => setStep("preview")}
              >
                Preview
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </DialogFooter>
          </div>
        )}

        {step === "preview" && parsedCSV && (
          <div className="space-y-4">
            {usingSavedMapping && (
              <div className="flex items-center justify-between rounded-lg border border-border bg-muted/30 px-3 py-2">
                <div className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-status-closed" />
                  <span className="text-sm text-foreground">Using saved column mapping</span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setUsingSavedMapping(false)
                    setStep("map")
                  }}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Re-map
                </Button>
              </div>
            )}

            <div className="rounded-lg border border-border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="text-xs">Title</TableHead>
                    <TableHead className="text-xs">Type</TableHead>
                    <TableHead className="text-xs">App Code</TableHead>
                    <TableHead className="text-xs">Priority</TableHead>
                    <TableHead className="text-xs">Location</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {previewVulns.length > 0 ? (
                    previewVulns.map((v) => (
                      <TableRow key={v.id}>
                        <TableCell className="text-xs py-1.5 max-w-[160px] truncate">
                          {v.title}
                        </TableCell>
                        <TableCell className="text-xs py-1.5">{v.type}</TableCell>
                        <TableCell className="text-xs py-1.5">{v.appCode}</TableCell>
                        <TableCell className="text-xs py-1.5">{v.priority}</TableCell>
                        <TableCell className="text-xs py-1.5 max-w-[120px] truncate">
                          {v.location}
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center text-xs text-muted-foreground py-4">
                        No valid rows found. Check your column mapping.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>

            {previewVulns.length > 0 && (
              <p className="text-xs text-muted-foreground">
                Showing first {previewVulns.length} of {parsedCSV.rows.length} rows
              </p>
            )}

            <DialogFooter>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setUsingSavedMapping(false)
                  setStep("map")
                }}
              >
                Edit Mapping
              </Button>
              <Button size="sm" onClick={handleImport} disabled={previewVulns.length === 0}>
                Import {parsedCSV.rows.length} Rows
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
