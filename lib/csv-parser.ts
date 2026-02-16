import type { Vulnerability, ColumnMapping, Priority } from "./types"

export type ParsedCSV = {
  headers: string[]
  rows: string[][]
}

export function parseCSV(text: string): ParsedCSV {
  const lines = text.split(/\r?\n/).filter((line) => line.trim() !== "")
  if (lines.length === 0) return { headers: [], rows: [] }

  const parseLine = (line: string): string[] => {
    const result: string[] = []
    let current = ""
    let inQuotes = false

    for (let i = 0; i < line.length; i++) {
      const char = line[i]
      if (char === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"'
          i++
        } else {
          inQuotes = !inQuotes
        }
      } else if (char === "," && !inQuotes) {
        result.push(current.trim())
        current = ""
      } else {
        current += char
      }
    }
    result.push(current.trim())
    return result
  }

  const headers = parseLine(lines[0])
  const rows = lines.slice(1).map(parseLine)

  return { headers, rows }
}

function normalizePriority(value: string): Priority {
  const lower = value.toLowerCase().trim()
  if (lower.includes("critical") || lower === "p1" || lower === "1") return "Critical"
  if (lower.includes("high") || lower === "p2" || lower === "2") return "High"
  if (lower.includes("medium") || lower.includes("med") || lower === "p3" || lower === "3") return "Medium"
  return "Low"
}

export function mapCSVToVulnerabilities(
  parsed: ParsedCSV,
  mapping: ColumnMapping
): Vulnerability[] {
  const { headers, rows } = parsed

  const getIndex = (columnName: string): number => {
    if (!columnName) return -1
    return headers.indexOf(columnName)
  }

  const titleIdx = getIndex(mapping.title)
  const typeIdx = getIndex(mapping.type)
  const appCodeIdx = getIndex(mapping.appCode)
  const priorityIdx = getIndex(mapping.priority)
  const fixByDateIdx = getIndex(mapping.fixByDate)
  const locationIdx = getIndex(mapping.location)
  const descriptionIdx = getIndex(mapping.description)

  const now = new Date().toISOString()

  return rows
    .filter((row) => {
      // Must have at least title and type
      const title = titleIdx >= 0 ? row[titleIdx]?.trim() : ""
      return title !== ""
    })
    .map((row) => {
      const getValue = (idx: number): string => {
        if (idx < 0 || idx >= row.length) return ""
        return row[idx]?.trim() ?? ""
      }

      return {
        id: crypto.randomUUID(),
        title: getValue(titleIdx) || "Untitled",
        type: getValue(typeIdx) || "Unknown",
        appCode: getValue(appCodeIdx) || "N/A",
        priority: normalizePriority(getValue(priorityIdx) || "Low"),
        status: "Open" as const,
        fixByDate: getValue(fixByDateIdx) || "",
        location: getValue(locationIdx) || "",
        description: getValue(descriptionIdx) || "",
        createdAt: now,
        updatedAt: now,
      }
    })
}
