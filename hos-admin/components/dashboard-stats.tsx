"use client"

import * as React from "react"
import { MousePointerClick, UserRound, Banknote, HeartPulse } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { api } from "@/lib/api"

interface StatsData {
  staffCount?: number
  appointmentsToday?: number
  appointmentsThisWeek?: number
  pendingClaims?: number
}

export function DashboardStats() {
  const [stats, setStats] = React.useState<StatsData>({})

  React.useEffect(() => {
    api.get<StatsData>("/dashboard/stats").then((r) => setStats(r.data || {})).catch(() => {})
  }, [])

  const statCards = [
    { title: "Today Appointments", value: String(stats.appointmentsToday ?? "—"), subValue: `${stats.appointmentsThisWeek ?? "—"} this week`, icon: MousePointerClick, color: "bg-blue-50 text-blue-500", subColor: "text-blue-400" },
    { title: "Staff", value: String(stats.staffCount ?? "—"), subValue: "Active", icon: UserRound, color: "bg-green-50 text-green-500", subColor: "text-muted-foreground" },
    { title: "Revenue", value: "—", subValue: "Today", icon: Banknote, color: "bg-emerald-50 text-emerald-600", subColor: "text-muted-foreground" },
    { title: "Pending Claims", value: String(stats.pendingClaims ?? "—"), subValue: "Awaiting approval", icon: HeartPulse, color: "bg-red-50 text-red-500", subColor: "text-red-400" },
  ]

  return (
    <div className="grid grid-cols-4 gap-4">
      {statCards.map((stat, i) => (
        <Card key={i} className="border border-border/40 shadow-none rounded-xl overflow-hidden hover:border-primary/20 transition-all group">
          <CardContent className="px-6">
            <div className={`w-10 h-10 rounded-xl ${stat.color} flex items-center justify-center mb-1 group-hover:scale-110 transition-transform`}>
              <stat.icon className="w-5 h-5" />
            </div>
            <div className="px-1 space-y-0.5">
              <p className="text-[10px] font-bold text-muted-foreground uppercase leading-tight">{stat.title}</p>
              <h3 className="text-xl font-black text-foreground leading-tight">{stat.value}</h3>
              <p className={`text-[10px] font-black ${stat.subColor} leading-tight`}>{stat.subValue}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
