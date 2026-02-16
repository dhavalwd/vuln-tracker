export type Priority = "Critical" | "High" | "Medium" | "Low"

export type Status = "Open" | "In Progress" | "Remediated" | "Closed"

export type Vulnerability = {
  id: string
  title: string
  type: string
  appCode: string
  priority: Priority
  status: Status
  fixByDate: string
  location: string
  description: string
  createdAt: string
  updatedAt: string
}

export type ColumnMapping = {
  title: string
  type: string
  appCode: string
  priority: string
  fixByDate: string
  location: string
  description: string
}

export const VULNERABILITY_FIELDS: { key: keyof ColumnMapping; label: string; required: boolean }[] = [
  { key: "title", label: "Title / Name", required: true },
  { key: "type", label: "Vulnerability Type", required: true },
  { key: "appCode", label: "App Code", required: true },
  { key: "priority", label: "Priority", required: true },
  { key: "fixByDate", label: "Fix By Date", required: false },
  { key: "location", label: "Location", required: false },
  { key: "description", label: "Description", required: false },
]

export const STATUS_TRANSITIONS: Record<Status, Status[]> = {
  Open: ["In Progress"],
  "In Progress": ["Remediated", "Open"],
  Remediated: ["Closed", "In Progress"],
  Closed: ["Open"],
}

export const PRIORITIES: Priority[] = ["Critical", "High", "Medium", "Low"]
export const STATUSES: Status[] = ["Open", "In Progress", "Remediated", "Closed"]
