"use client"

import * as React from "react"
import { ChevronLeft, User, Mail, Phone, MapPin, Calendar, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { api } from "@/lib/api"

interface FullMember {
  _id?: string
  memberId?: string
  status?: string
  enrollmentDate?: string
  plan?: { name?: string; premium?: number; benefits?: string; coverageAmount?: number }
  patient?: { _id?: string; firstName?: string; lastName?: string; email?: string; phone?: string }
}

interface Payment {
  _id?: string
  amount?: number
  paidAt?: string
  status?: string
  metadata?: { type?: string }
}

interface Claim {
  _id?: string
  amount?: number
  type?: string
  status?: string
  createdAt?: string
}

interface MemberProfileProps {
  member: any
  onBack: () => void
  onViewClaim: (claim: any) => void
}

export function MemberProfile({ member, onBack, onViewClaim }: MemberProfileProps) {
  const [fullMember, setFullMember] = React.useState<FullMember | null>(null)
  const [payments, setPayments] = React.useState<Payment[]>([])
  const [claims, setClaims] = React.useState<Claim[]>([])
  const [loading, setLoading] = React.useState(true)

  const memberId = member?._id

  React.useEffect(() => {
    if (!memberId) {
      setLoading(false)
      return
    }
    setLoading(true)
    api.get<FullMember>(`/health-connect/members/${memberId}`)
      .then((r) => r.data)
      .then((m) => {
        setFullMember(m || null)
        const patientId = m?.patient?._id
        if (patientId) {
          Promise.all([
            api.get<Payment[]>(`/payments/patient/${patientId}`).then((x) => Array.isArray(x.data) ? x.data : []).catch(() => []),
            api.get<Claim[]>(`/health-connect/claims?patientId=${patientId}`).then((x) => Array.isArray(x.data) ? x.data : []).catch(() => []),
          ]).then(([pmts, clms]) => {
            setPayments(pmts)
            setClaims(clms)
          })
        } else {
          setPayments([])
          setClaims([])
        }
      })
      .catch(() => setFullMember(null))
      .finally(() => setLoading(false))
  }, [memberId])

  const m = fullMember
  const name = m?.patient ? [m.patient.firstName, m.patient.lastName].filter(Boolean).join(" ") : member?.name || "—"
  const initials = name ? name.split(" ").map((s) => s[0]).join("").slice(0, 2).toUpperCase() : "—"
  const phone = m?.patient?.phone || member?.phone || "—"
  const email = m?.patient?.email || member?.email || "—"
  const planName = m?.plan?.name || member?.plan?.name || "—"
  const premium = m?.plan?.premium != null ? `GHS ${m.plan.premium}` : "—"
  const memberSince = m?.enrollmentDate ? new Date(m.enrollmentDate).toLocaleDateString("en-GB", { month: "short", day: "numeric", year: "numeric" }) : "—"
  const approvedCount = claims.filter((c) => c.status === "approved" || c.status === "paid").length

  if (loading && !fullMember) {
    return (
      <div className="flex items-center justify-center py-24 text-muted-foreground">Loading…</div>
    )
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-left-4 duration-300 max-w-4xl mx-auto pb-12">
      {/* Header */}
      <div className="flex items-start gap-4">
        <Button variant="ghost" size="icon" onClick={onBack} className="rounded-xl hover:bg-muted/50 mt-1">
          <ChevronLeft className="w-5 h-5" />
        </Button>
        <div className="flex items-center gap-6">
          <div className="w-16 h-16 rounded-2xl bg-blue-600 flex items-center justify-center text-white border border-blue-700 shadow-xl font-black text-xl">
            {initials}
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-black text-foreground">{name}</h2>
              <div className="flex gap-2">
                <Badge className="bg-green-100 text-green-600 border-none shadow-none font-black text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-lg">
                  {m?.status || "Active"}
                </Badge>
              </div>
            </div>
            <div className="space-y-0.5">
              {phone !== "—" && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Phone className="w-3.5 h-3.5" />
                  <span className="text-sm font-bold">{phone}</span>
                </div>
              )}
              {email !== "—" && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Mail className="w-3.5 h-3.5" />
                  <span className="text-sm font-bold">{email}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Renewal Alert - only show when plan expiry is available from API */}
      {m?.status === "active" && (m as { planExpiryDate?: string })?.planExpiryDate && (
      <Card className="border-none bg-orange-50/50 rounded-2xl">
        <CardContent className="p-4 flex items-center justify-between">
          <div className="flex items-start gap-3">
            <div className="text-orange-600 mt-0.5">
              <AlertCircle className="w-4 h-4" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-black text-orange-800 uppercase tracking-tight">Renewal Due Soon</p>
              <p className="text-[10px] font-bold text-orange-700/70">This member&apos;s plan expires on {new Date((m as { planExpiryDate?: string }).planExpiryDate!).toLocaleDateString("en-GB", { month: "long", day: "numeric", year: "numeric" })}. Send a renewal reminder to ensure continued coverage.</p>
            </div>
          </div>
          <Button className="bg-orange-600 hover:bg-orange-700 text-white font-black text-[10px] uppercase tracking-widest h-9 px-4 rounded-xl shadow-none shrink-0 ml-4">
            Send Renewal Reminder
          </Button>
        </CardContent>
      </Card>
      )}

      {/* Summary Stats List */}
      <div className="space-y-4">
        {[
          { label: "Plan Type", value: planName },
          { label: "Member Since", value: memberSince },
          { label: "Total Claims", value: String(claims.length) },
          { label: "Approved Claims", value: String(approvedCount) },
        ].map((stat, i) => (
          <Card key={i} className="border border-border/40 shadow-none rounded-2xl bg-white">
            <CardContent className="p-4 flex items-center justify-between">
              <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{stat.label}</p>
              <p className={`text-sm font-black ${stat.color || 'text-foreground'}`}>{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Membership Details */}
      <Card className="border border-border/40 shadow-none rounded-2xl bg-white overflow-hidden">
        <CardContent className="p-6 space-y-6">
          <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-widest border-b border-border/40 pb-2">Membership Details</h3>
          <div className="grid grid-cols-1 gap-y-6">
            <DetailItem label="Full Name" value={name} />
            <DetailItem label="Plan Type" value={planName} />
            <DetailItem label="Monthly Contribution" value={premium} />
            <DetailItem label="Medical Limit" value={m?.plan?.coverageAmount != null ? `GHS ${m.plan.coverageAmount.toLocaleString()} annually` : "—"} />
            {m?.plan?.coverageAmount != null && claims.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">Coverage used</p>
                  <p className="text-[11px] font-black text-foreground">GHS {claims.filter((c) => c.status === "approved" || c.status === "paid").reduce((s, c) => s + (c.amount || 0), 0).toLocaleString()}</p>
                </div>
                <Progress value={Math.min(100, (claims.filter((c) => c.status === "approved" || c.status === "paid").reduce((s, c) => s + (c.amount || 0), 0) / m.plan.coverageAmount) * 100)} className="h-2 bg-muted/30 rounded-full" indicatorClassName="bg-red-600" />
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Family Members - primary only, no dependents API */}
      <Card className="border border-border/40 shadow-none rounded-2xl bg-white overflow-hidden">
        <CardContent className="p-6 space-y-6">
          <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-widest border-b border-border/40 pb-2">Family Members</h3>
          <div className="space-y-4">
            {m?.patient && (
              <div className="flex items-center justify-between p-4 rounded-xl border border-border/40 bg-muted/5">
                <div className="space-y-0.5">
                  <h4 className="text-sm font-black text-foreground">{[m.patient.firstName, m.patient.lastName].filter(Boolean).join(" ") || "—"}</h4>
                  <p className="text-[10px] font-bold text-muted-foreground">Primary Member</p>
                </div>
                <Badge variant="outline" className="border-none shadow-none font-black text-[8px] uppercase tracking-wider px-2 py-0.5 rounded-lg bg-blue-100 text-blue-600">
                  Primary
                </Badge>
              </div>
            )}
            {!m?.patient && <p className="text-sm text-muted-foreground">No member details</p>}
          </div>
        </CardContent>
      </Card>

      {/* Recent Claims History */}
      <Card className="border border-border/40 shadow-none rounded-2xl bg-white overflow-hidden">
        <CardContent className="p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-border/40 pb-2">
            <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Recent Claims History</h3>
          </div>
          <div className="space-y-4">
            {claims.length === 0 && <p className="text-sm text-muted-foreground">No claims recorded</p>}
            {claims.slice(0, 10).map((claim) => (
              <div key={claim._id} className="flex items-center justify-between p-4 rounded-xl bg-muted/5">
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <h4 className="text-sm font-black text-foreground uppercase">{claim._id?.slice(-8) || "—"}</h4>
                    <Badge className={`border-none shadow-none font-black text-[8px] uppercase tracking-wider px-2 py-0.5 rounded-lg ${
                      claim.status === "submitted" || claim.status === "processing" ? "bg-orange-100 text-orange-600" :
                      claim.status === "approved" || claim.status === "paid" ? "bg-green-100 text-green-600" :
                      "bg-red-100 text-red-600"
                    }`}>
                      {claim.status}
                    </Badge>
                  </div>
                  <p className="text-[10px] font-bold text-muted-foreground">{claim.type || "Claim"} • {claim.createdAt ? new Date(claim.createdAt).toLocaleDateString() : "—"}</p>
                </div>
                <div className="text-right space-y-1">
                  <p className="text-sm font-black text-foreground">GHS {claim.amount?.toLocaleString() ?? "—"}</p>
                  <Button variant="link" onClick={() => onViewClaim(claim)} className="text-[9px] font-black uppercase tracking-widest h-auto p-0 text-primary">View Details</Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Payment History */}
      <Card className="border border-border/40 shadow-none rounded-2xl bg-white overflow-hidden">
        <CardContent className="p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-border/40 pb-2">
            <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Payment History</h3>
          </div>
          <div className="space-y-4">
            {payments.length === 0 && <p className="text-sm text-muted-foreground">No payment history</p>}
            {payments.slice(0, 10).map((pmt) => (
              <div key={pmt._id} className="flex items-center justify-between p-4 rounded-xl bg-muted/5">
                <div className="space-y-0.5">
                  <h4 className="text-sm font-black text-foreground">{pmt.metadata?.type || "Payment"}</h4>
                  <p className="text-[9px] font-bold text-muted-foreground uppercase">{pmt.paidAt ? new Date(pmt.paidAt).toLocaleDateString("en-GB", { month: "long", year: "numeric" }) : "—"}</p>
                  <p className="text-[9px] font-medium text-muted-foreground">{pmt.paidAt ? new Date(pmt.paidAt).toLocaleDateString() : "—"}</p>
                </div>
                <p className="text-sm font-black text-green-600">GHS {pmt.amount?.toLocaleString() ?? "—"}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function DetailItem({ label, value }: { label: string, value: string }) {
  return (
    <div className="flex items-center justify-between">
      <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{label}</p>
      <p className="text-sm font-black text-foreground">{value}</p>
    </div>
  )
}
