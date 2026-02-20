"use client"

import * as React from "react"
import { ChevronLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { api } from "@/lib/api"

interface ClaimDetailsProps {
  claim: {
    _id?: string
    status?: string
    amount?: number
    type?: string
    description?: string
    createdAt?: string
    patient?: { firstName?: string; lastName?: string; email?: string; phone?: string }
    member?: {
      plan?: { name?: string; coverageAmount?: number }
      enrollmentDate?: string
    }
  } | null
  onBack: () => void
}

function formatDate(d?: string) {
  if (!d) return "—"
  return new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })
}

export function ClaimDetails({ claim, onBack }: ClaimDetailsProps) {
  const [loading, setLoading] = React.useState<string | null>(null)

  if (!claim) return null

  const patient = claim.patient
  const fullName = patient ? [patient.firstName, patient.lastName].filter(Boolean).join(" ") || "—" : "—"
  const contact = [patient?.phone, patient?.email].filter(Boolean).join(" • ") || "—"
  const planName = claim.member?.plan?.name || "—"
  const coverageAmount = claim.member?.plan?.coverageAmount
  const coverageRemaining = coverageAmount != null ? `GHS ${coverageAmount.toLocaleString()}` : "—"
  const memberSince = claim.member?.enrollmentDate ? formatDate(claim.member.enrollmentDate) : "—"
  const statusLabel = claim.status === "processing" ? "Processing" : claim.status === "submitted" ? "Pending Review" : claim.status || "—"
  const isPending = claim.status === "submitted" || claim.status === "processing"

  const handleApprove = async () => {
    if (!claim._id) return
    setLoading("approve")
    try {
      await api.put(`/health-connect/claims/${claim._id}/approve`)
      onBack()
    } catch {
      setLoading(null)
    }
  }

  const handleReject = async () => {
    if (!claim._id) return
    setLoading("reject")
    try {
      await api.put(`/health-connect/claims/${claim._id}/reject`, {})
      onBack()
    } catch {
      setLoading(null)
    }
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-left-4 duration-300 max-w-4xl mx-auto pb-12">
      <div className="flex items-center gap-6">
        <Button variant="ghost" size="icon" onClick={onBack} className="rounded-xl hover:bg-muted/50 shrink-0">
          <ChevronLeft className="w-6 h-6" />
        </Button>
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-black text-foreground">{claim._id ? `CLM-${String(claim._id).slice(-8).toUpperCase()}` : "—"}</h2>
            <Badge className="bg-orange-100 text-orange-600 border-none shadow-none font-black text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-lg">
              {statusLabel}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground font-medium mt-0.5">Submitted on {formatDate(claim.createdAt)}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <Card className="border border-border/40 shadow-none rounded-2xl bg-white">
          <CardContent className="p-6">
            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1.5">Claim Amount</p>
            <p className="text-2xl font-black text-foreground">GHS {claim.amount != null ? claim.amount.toLocaleString() : "—"}</p>
          </CardContent>
        </Card>
        <Card className="border border-border/40 shadow-none rounded-2xl bg-white">
          <CardContent className="p-6">
            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1.5">Coverage Remaining</p>
            <p className="text-2xl font-black text-foreground">{coverageRemaining}</p>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-8">
        <section className="space-y-4">
          <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-widest border-b border-border/40 pb-2">Member Information</h3>
          <div className="grid grid-cols-1 gap-y-6">
            <InfoItem label="Full Name" value={fullName} />
            <InfoItem label="Plan Type" value={planName} />
            <InfoItem label="Coverage Limit" value={coverageAmount != null ? `GHS ${coverageAmount.toLocaleString()} annually` : "—"} />
            <InfoItem label="Member Since" value={memberSince} />
            <InfoItem label="Contact" value={contact || "—"} />
          </div>
        </section>

        <section className="space-y-4">
          <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-widest border-b border-border/40 pb-2">Claim Information</h3>
          <div className="grid grid-cols-1 gap-y-6">
            <InfoItem label="Claim Type" value={claim.type || "—"} />
            <InfoItem label="Date of Treatment" value={formatDate(claim.createdAt)} />
            {claim.description && <InfoItem label="Description" value={claim.description} />}
          </div>
        </section>

        <section className="space-y-4">
          <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-widest border-b border-border/40 pb-2">Supporting Documents</h3>
          <div className="flex items-center justify-center py-10 bg-muted/30 rounded-2xl border border-dashed border-border/40">
            <p className="text-[13px] font-medium text-muted-foreground">No documents attached</p>
          </div>
        </section>
      </div>

      {isPending && (
        <div className="grid grid-cols-2 gap-4 pt-4">
          <Button
            onClick={handleReject}
            disabled={!!loading}
            className="bg-red-600 hover:bg-red-700 text-white font-black text-[11px] uppercase tracking-widest h-14 rounded-xl shadow-none"
          >
            {loading === "reject" ? "Rejecting…" : "Reject Claim"}
          </Button>
          <Button
            onClick={handleApprove}
            disabled={!!loading}
            className="bg-green-600 hover:bg-green-700 text-white font-black text-[11px] uppercase tracking-widest h-14 rounded-xl shadow-none"
          >
            {loading === "approve" ? "Approving…" : "Approve Claim"}
          </Button>
        </div>
      )}
    </div>
  )
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-1">
      <p className="text-[9px] font-black text-muted-foreground uppercase tracking-wider">{label}</p>
      <p className="text-sm font-bold text-foreground">{value}</p>
    </div>
  )
}
