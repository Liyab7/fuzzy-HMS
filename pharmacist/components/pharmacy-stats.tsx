"use client"

import * as React from "react"
import { Card } from "@/components/ui/card"
import { Pill, AlertCircle, ShoppingBag, Users } from "lucide-react"
import { api } from "@/lib/api"

interface StatsData {
  pendingOrders?: number
  dispensedToday?: number
  lowStockCount?: number
}

export function PharmacyStats() {
  const [statsData, setStatsData] = React.useState<StatsData>({})
  React.useEffect(() => {
    api.get<StatsData>("/dashboard/stats").then((r) => setStatsData(r.data || {})).catch(() => setStatsData({}))
  }, [])

  const stats = [
    { label: "Pending Prescriptions", value: String(statsData.pendingOrders ?? 0), description: "pending orders", icon: Pill, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "Low Stock Items", value: String(statsData.lowStockCount ?? 0), description: "Needs reordering", icon: AlertCircle, color: "text-amber-600", bg: "bg-amber-50" },
    { label: "Dispensed Today", value: String(statsData.dispensedToday ?? 0), description: "Today", icon: ShoppingBag, color: "text-emerald-600", bg: "bg-emerald-50" },
    { label: "Active Patients", value: "—", description: "Pharmacy records", icon: Users, color: "text-purple-600", bg: "bg-purple-50" },
  ]

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.label} className="p-6 border-none shadow-sm bg-white/50 backdrop-blur-sm rounded-3xl">
          <div className="flex items-center gap-4">
            <div className={`${stat.bg} p-3 rounded-2xl`}>
              <stat.icon className={`w-6 h-6 ${stat.color}`} />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
              <div className="flex items-baseline gap-2">
                <h3 className="text-2xl font-bold text-foreground">{stat.value}</h3>
                <span className="text-xs font-medium text-muted-foreground">{stat.description}</span>
              </div>
            </div>
          </div>
        </Card>
      ))}
    </div>
  )
}
