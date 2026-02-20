"use client"

import * as React from "react"
import { MousePointerClick, UserRound, Banknote, HeartPulse } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { api } from "@/lib/api"

interface StatsData {
  pendingOrders?: number
  dispensedToday?: number
  lowStockCount?: number
}

export function DashboardStats() {
  const [statsData, setStatsData] = React.useState<StatsData>({})
  React.useEffect(() => {
    api.get<StatsData>("/dashboard/stats").then((r) => setStatsData(r.data || {})).catch(() => setStatsData({}))
  }, [])

  const stats = [
    { title: "Today Request", value: String(statsData.pendingOrders ?? 0), subValue: "pending orders", icon: MousePointerClick, color: "bg-blue-50 text-blue-500", subColor: "text-blue-400" },
    { title: "Dispensed Today", value: String(statsData.dispensedToday ?? 0), subValue: "Today", icon: UserRound, color: "bg-green-50 text-green-500", subColor: "text-muted-foreground" },
    { title: "Low Stock", value: String(statsData.lowStockCount ?? 0), subValue: "Items", icon: Banknote, color: "bg-emerald-50 text-emerald-600", subColor: "text-muted-foreground" },
    { title: "HealthConnect", value: "—", subValue: "Claims pending", icon: HeartPulse, color: "bg-red-50 text-red-500", subColor: "text-red-400" },
  ]

  return (
    <div className="grid grid-cols-4 gap-4">
      {stats.map((stat, i) => (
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
