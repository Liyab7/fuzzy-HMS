"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { api } from "@/lib/api"

interface ClaimRow {
  _id?: string
  status?: string
  amount?: number
  createdAt?: string
  patient?: { firstName?: string; lastName?: string }
  member?: { plan?: { name?: string } }
}

export function ClaimsProcessing({ onViewDetails }: { onViewDetails: (claim: any) => void }) {
  const [claims, setClaims] = React.useState<ClaimRow[]>([])

  React.useEffect(() => {
    api.get<ClaimRow[]>("/health-connect/claims").then((r) => setClaims(Array.isArray(r.data) ? r.data : [])).catch(() => setClaims([]))
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-black text-foreground uppercase tracking-wider">Pending Claims</h3>
        <Button variant="outline" className="border-border/60 hover:bg-muted/30 font-bold rounded-xl px-6 h-11 shadow-none text-sm uppercase tracking-widest">
          View Claim History
        </Button>
      </div>

      <div className="space-y-4">
        {claims.length === 0 && (
          <div className="p-12 text-center text-muted-foreground">No claims found</div>
        )}
        {claims.map((claim) => {
          const memberName = claim.patient ? [claim.patient.firstName, claim.patient.lastName].filter(Boolean).join(" ") : "—"
          const planName = claim.member?.plan?.name || "—"
          const date = claim.createdAt ? new Date(claim.createdAt).toISOString().slice(0, 10) : "—"
          return (
          <Card key={claim._id} className="border border-border/40 shadow-none rounded-2xl bg-white overflow-hidden group hover:border-primary/20 transition-all">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <span className="font-black text-sm text-foreground">{claim._id}</span>
                  <Badge variant="outline" className="bg-orange-50 text-orange-600 border-none px-2.5 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-wider">
                    {claim.status || "—"}
                  </Badge>
                </div>
                <div className="text-right">
                  <p className="text-lg font-black text-green-600 leading-none">GHS {(claim.amount ?? 0).toLocaleString()}</p>
                  <p className="text-[10px] font-bold text-muted-foreground mt-1">{date}</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-8 mb-6">
                <div>
                  <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">Member</p>
                  <p className="text-sm font-bold text-foreground">{memberName}</p>
                </div>
                <div>
                  <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">Plan</p>
                  <p className="text-sm font-bold text-foreground">{planName}</p>
                </div>
                <div>
                  <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">Service</p>
                  <p className="text-sm font-bold text-foreground">—</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Button 
                  variant="outline" 
                  onClick={() => onViewDetails({ ...claim, id: claim._id, member: memberName, plan: planName, amount: `GHS ${(claim.amount ?? 0).toLocaleString()}`, date })}
                  className="flex-1 border-border/60 hover:bg-muted/30 font-black text-[10px] uppercase tracking-widest h-11 rounded-xl"
                >
                  View Details
                </Button>
                <Button 
                  className="bg-red-500 hover:bg-red-600 text-white font-black text-[10px] uppercase tracking-widest h-11 px-6 rounded-xl shadow-none"
                >
                  Reject
                </Button>
                <Button 
                  className="bg-green-600 hover:bg-green-700 text-white font-black text-[10px] uppercase tracking-widest h-11 px-6 rounded-xl shadow-none"
                >
                  Approve
                </Button>
              </div>
            </CardContent>
          </Card>
        )})}
      </div>
    </div>
  )
}
