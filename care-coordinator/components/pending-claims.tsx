"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { api } from "@/lib/api"

interface ClaimRow {
  _id?: string
  patient?: { firstName?: string; lastName?: string }
  type?: string
  amount?: number
  status?: string
  createdAt?: string
}

export function PendingClaims() {
  const [claims, setClaims] = React.useState<ClaimRow[]>([])

  React.useEffect(() => {
    api.get<ClaimRow[]>("/health-connect/claims")
      .then((r) => {
        const all = Array.isArray(r.data) ? r.data : []
        const pending = all.filter((c: ClaimRow) => c.status === "submitted" || c.status === "processing").slice(0, 10)
        setClaims(pending)
      })
      .catch(() => setClaims([]))
  }, [])

  return (
    <Card className="border border-border/40 shadow-none rounded-xl">
      <CardHeader className="px-6 ">
        <CardTitle className="text-lg font-bold">Pending Claims Approval</CardTitle>
      </CardHeader>
      <CardContent className="px-6 space-y-3">
        {claims.length === 0 && (
          <div className="py-8 text-center text-muted-foreground">No pending claims</div>
        )}
        {claims.map((claim) => {
          const name = claim.patient ? [claim.patient.firstName, claim.patient.lastName].filter(Boolean).join(" ") : "—"
          const dateStr = claim.createdAt ? new Date(claim.createdAt).toISOString().slice(0, 10) : ""
          const details = `${claim.type || "—"} • ${dateStr}`
          return (
            <div key={claim._id} className="flex items-center justify-between p-4 bg-muted/30 rounded-2xl border border-border/20 hover:border-primary/20 transition-all hover:bg-white shadow-none">
              <div>
                <h4 className="font-bold text-foreground">{name}</h4>
                <p className="text-sm text-muted-foreground font-medium">{details}</p>
              </div>
              <span className="font-black text-primary text-sm">
                GHS {claim.amount ?? "—"}
              </span>
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}
