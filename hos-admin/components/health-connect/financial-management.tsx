"use client"

import * as React from "react"
import { FileText, ArrowUpRight, ArrowDownLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { api } from "@/lib/api"

interface FinancialSummary {
  revenue: number
  paymentCount: number
  claimsApprovedTotal: number
  claimsApprovedCount: number
  period?: { startDate?: string; endDate?: string }
}

interface ContributionItem {
  _id: string
  member: string
  plan: string
  date: string
  amount: number
}

export function FinancialManagement() {
  const [summary, setSummary] = React.useState<FinancialSummary | null>(null)
  const [contributions, setContributions] = React.useState<ContributionItem[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    const now = new Date()
    const startDate = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10)
    const endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().slice(0, 10)
    const monthLabel = now.toLocaleDateString("en-GB", { month: "long", year: "numeric" })

    Promise.all([
      api.get<FinancialSummary>(`/financial/summary?startDate=${startDate}&endDate=${endDate}`).then((r) => r.data).catch(() => null),
      api.get<ContributionItem[]>(`/financial/contributions?limit=20`).then((r) => Array.isArray(r.data) ? r.data : []).catch(() => []),
    ])
      .then(([s, c]) => {
        setSummary(s || null)
        setContributions(c)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const monthLabel = new Date().toLocaleDateString("en-GB", { month: "long", year: "numeric" })
  const revenue = summary?.revenue ?? 0
  const claimsPaid = summary?.claimsApprovedTotal ?? 0

  if (loading && !summary && contributions.length === 0) {
    return (
      <div className="space-y-8">
        <div className="flex items-center justify-center py-12 text-muted-foreground">Loading financial data…</div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-black text-foreground uppercase tracking-wider">Financial Overview</h3>
        <Button className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl px-6 h-11 shadow-none text-sm uppercase tracking-widest">
          Generate Report
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        <div className="bg-green-50 border border-green-100 rounded-2xl p-6 flex items-start justify-between">
          <div className="space-y-1">
            <p className="text-[10px] font-black text-green-700 uppercase tracking-widest">Revenue from Memberships</p>
            <h4 className="text-2xl font-black text-green-700 leading-tight">GHS {revenue.toLocaleString()}</h4>
            <p className="text-[10px] font-bold text-green-600/80 uppercase">{monthLabel}</p>
          </div>
          <div className="bg-green-100 p-2 rounded-xl">
            <ArrowUpRight className="w-5 h-5 text-green-700" />
          </div>
        </div>

        <div className="bg-red-50 border border-red-100 rounded-2xl p-6 flex items-start justify-between">
          <div className="space-y-1">
            <p className="text-[10px] font-black text-red-700 uppercase tracking-widest">Claims Paid Out</p>
            <h4 className="text-2xl font-black text-red-700 leading-tight">GHS {claimsPaid.toLocaleString()}</h4>
            <p className="text-[10px] font-bold text-red-600/80 uppercase">{monthLabel}</p>
          </div>
          <div className="bg-red-100 p-2 rounded-xl">
            <ArrowDownLeft className="w-5 h-5 text-red-700" />
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Recent Contributions Logs</h3>
          <Button variant="link" className="text-[10px] font-black uppercase tracking-widest text-primary h-auto p-0">View All</Button>
        </div>

        <Card className="border border-border/40 shadow-none rounded-2xl bg-white overflow-hidden">
          <div className="divide-y divide-border/30">
            {contributions.length === 0 && (
              <div className="p-8 text-center text-sm text-muted-foreground">No contributions recorded</div>
            )}
            {contributions.map((log) => (
              <div key={log._id} className="p-4 flex items-center justify-between hover:bg-muted/10 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-muted/30 flex items-center justify-center">
                    <FileText className="w-5 h-5 text-muted-foreground" />
                  </div>
                  <div>
                    <h5 className="text-sm font-black text-foreground">{log.member || "—"}</h5>
                    <p className="text-[10px] font-bold text-muted-foreground">{log.plan} • {log.date}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-sm font-black text-green-600">GHS {log.amount?.toLocaleString() ?? "—"}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
