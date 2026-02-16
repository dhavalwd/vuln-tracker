"use client"

import { useCallback, useSyncExternalStore } from "react"
import type { Vulnerability, ColumnMapping, Status } from "./types"
import { SEED_DATA } from "./seed-data"

const STORAGE_KEY = "vulntracker-vulnerabilities"
const MAPPING_KEY = "vulntracker-column-mapping"
const SEEDED_KEY = "vulntracker-seeded"

// Seed localStorage on first visit
function ensureSeeded() {
  if (typeof window === "undefined") return
  if (localStorage.getItem(SEEDED_KEY)) return
  if (!localStorage.getItem(STORAGE_KEY)) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_DATA))
  }
  localStorage.setItem(SEEDED_KEY, "true")
}

if (typeof window !== "undefined") {
  ensureSeeded()
}

// Simple external store for localStorage reactivity
let listeners: (() => void)[] = []
let cachedSnapshot: Vulnerability[] = []
let cachedRaw: string | null = null
const SERVER_SNAPSHOT: Vulnerability[] = []

function emitChange() {
  // Invalidate cache so next getSnapshot reads fresh data
  cachedRaw = null
  for (const listener of listeners) {
    listener()
  }
}

function subscribe(listener: () => void) {
  listeners = [...listeners, listener]
  return () => {
    listeners = listeners.filter((l) => l !== listener)
  }
}

function getSnapshot(): Vulnerability[] {
  if (typeof window === "undefined") return SERVER_SNAPSHOT
  const raw = localStorage.getItem(STORAGE_KEY)
  // Return cached result if the underlying string hasn't changed
  if (raw === cachedRaw) return cachedSnapshot
  cachedRaw = raw
  if (!raw) {
    cachedSnapshot = []
    return cachedSnapshot
  }
  try {
    cachedSnapshot = JSON.parse(raw) as Vulnerability[]
  } catch {
    cachedSnapshot = []
  }
  return cachedSnapshot
}

function getServerSnapshot(): Vulnerability[] {
  return SERVER_SNAPSHOT
}

function setVulnerabilities(vulns: Vulnerability[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(vulns))
  emitChange()
}

export function useVulnerabilities() {
  const vulnerabilities = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

  const addVulnerabilities = useCallback((newVulns: Vulnerability[]) => {
    const current = getSnapshot()
    setVulnerabilities([...current, ...newVulns])
  }, [])

  const updateStatus = useCallback((id: string, status: Status) => {
    const current = getSnapshot()
    const updated = current.map((v) =>
      v.id === id ? { ...v, status, updatedAt: new Date().toISOString() } : v
    )
    setVulnerabilities(updated)
  }, [])

  const deleteVulnerability = useCallback((id: string) => {
    const current = getSnapshot()
    setVulnerabilities(current.filter((v) => v.id !== id))
  }, [])

  const clearAll = useCallback(() => {
    setVulnerabilities([])
  }, [])

  return {
    vulnerabilities,
    addVulnerabilities,
    updateStatus,
    deleteVulnerability,
    clearAll,
  }
}

// Column mapping persistence
export function getSavedMapping(): ColumnMapping | null {
  if (typeof window === "undefined") return null
  const raw = localStorage.getItem(MAPPING_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as ColumnMapping
  } catch {
    return null
  }
}

export function saveMapping(mapping: ColumnMapping) {
  localStorage.setItem(MAPPING_KEY, JSON.stringify(mapping))
}
