"use client"

import { useEffect, useState } from "react"
import { MousePointerClick, UserRound, Banknote, HeartPulse } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { api } from "@/lib/api"

interface StatsData {
  myTasksPending?: number
  myTasksToday?: number
  programsCount?: number
  unreadNotifications?: number
}

export function DashboardStats() {
  const [stats, setStats] = useState([
    { title: "Pending Tasks", value: "0", subValue: "To do", icon: MousePointerClick, color: "bg-blue-50 text-blue-500", subColor: "text-blue-400" },
    { title: "Tasks Today", value: "0", subValue: "Today", icon: UserRound, color: "bg-green-50 text-green-500", subColor: "text-muted-foreground" },
    { title: "Programs", value: "0", subValue: "Active", icon: Banknote, color: "bg-emerald-50 text-emerald-600", subColor: "text-muted-foreground" },
    { title: "Notifications", value: "0", subValue: "Unread", icon: HeartPulse, color: "bg-red-50 text-red-500", subColor: "text-red-400" },
  ])

  useEffect(() => {
    api.get<StatsData>("/dashboard/stats")
      .then((r) => {
        if (r.success && r.data) {
          const d = r.data
          setStats([
            { title: "Pending Tasks", value: String(d.myTasksPending ?? 0), subValue: "To do", icon: MousePointerClick, color: "bg-blue-50 text-blue-500", subColor: "text-blue-400" },
            { title: "Tasks Today", value: String(d.myTasksToday ?? 0), subValue: "Today", icon: UserRound, color: "bg-green-50 text-green-500", subColor: "text-muted-foreground" },
            { title: "Programs", value: String(d.programsCount ?? 0), subValue: "Active", icon: Banknote, color: "bg-emerald-50 text-emerald-600", subColor: "text-muted-foreground" },
            { title: "Notifications", value: String(d.unreadNotifications ?? 0), subValue: "Unread", icon: HeartPulse, color: "bg-red-50 text-red-500", subColor: "text-red-400" },
          ])
        }
      })
      .catch(() => {})
  }, [])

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
