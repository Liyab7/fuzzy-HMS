"use client"

import { useEffect, useState } from "react"
import { Card } from "@/components/ui/card"
import { ClipboardList, FlaskConical, CheckCircle2, Timer } from "lucide-react"
import { api } from "@/lib/api"

interface StatsData {
  pendingRequests?: number
  sampleCollectedToday?: number
  resultsPendingApproval?: number
}

export function LabDashboardStats() {
  const [stats, setStats] = useState<StatsData>({})

  useEffect(() => {
    api.get<StatsData>("/dashboard/stats").then((r) => setStats(r.data || {})).catch(() => setStats({}))
  }, [])

  const statItems = [
    { label: "Today Request", value: String(stats.pendingRequests ?? "—"), icon: ClipboardList, color: "text-purple-600", bg: "bg-purple-100", sub: "Pending tests" },
    { label: "In Progress", value: String(stats.resultsPendingApproval ?? "—"), icon: FlaskConical, color: "text-blue-600", bg: "bg-blue-100", sub: "Results pending" },
    { label: "Completed Today", value: String(stats.sampleCollectedToday ?? "—"), icon: CheckCircle2, color: "text-green-600", bg: "bg-green-100", sub: "Samples collected" },
    { label: "Avg TAT(hrs)", value: "—", icon: Timer, color: "text-orange-600", bg: "bg-orange-100", sub: "Within target" },
  ]

  return (
    <div className="grid grid-cols-4 gap-4">
      {statItems.map((stat) => (
        <Card key={stat.label} className="border border-border/40 shadow-none rounded-xl overflow-hidden hover:border-[#22c55e]/20 transition-all group p-0">
          <div className="p-6 space-y-4">
            <div className={`${stat.bg} ${stat.color} w-10 h-10 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform`}>
              <stat.icon className="w-5 h-5" />
            </div>
            <div className="space-y-0.5">
              <p className="text-[10px] font-bold text-muted-foreground uppercase leading-tight">{stat.label}</p>
              <h3 className="text-xl font-bold text-foreground leading-tight">{stat.value}</h3>
              {stat.sub && <p className="text-[10px] font-bold text-muted-foreground leading-tight">{stat.sub}</p>}
            </div>
          </div>
        </Card>
      ))}
    </div>
  )
}
