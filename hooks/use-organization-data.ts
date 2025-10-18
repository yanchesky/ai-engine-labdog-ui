"use client"

import { useState, useEffect } from "react"

export interface Employee {
  id: string
  name: string
  role: string
  type: "employee"
  identity_context: string
  work_record: any[]
  context: string
}

export interface Team {
  id: string
  name: string
  type: "team"
  identity_context: string
  employees: Employee[]
}

export interface Department {
  id: string
  name: string
  type: "department"
  identity_context: string
  teams: Team[]
}

export interface OrganizationData {
  id: string
  name: string
  type: "company"
  identity_context: string
  departments: Department[]
}

export function useOrganizationData() {
  const [data, setData] = useState<OrganizationData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        setError(null)

        const response = await fetch("https://milly-wishful-riley.ngrok-free.dev/api/organization/hierarchy", {
          headers: {
            "ngrok-skip-browser-warning": "true",
          },
        })

        if (!response.ok) {
          throw new Error(`Failed to fetch: ${response.status} ${response.statusText}`)
        }

        const jsonData = await response.json()
        setData(jsonData)
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred")
        console.error("Error fetching organization data:", err)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  return { data, loading, error }
}
