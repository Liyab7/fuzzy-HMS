"use client"

import { useEffect, useState } from "react"
import { Calendar, Users, Building2, HeartPulse } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { api } from "@/lib/api"

export function DashboardStats() {
  const [stats, setStats] = useState([
    { label: "Today's Appointments", value: "0", icon: Calendar, color: "bg-blue-500/10 text-blue-500" },
    { label: "Upcoming", value: "0", icon: Users, color: "bg-purple-500/10 text-purple-500" },
    { label: "My Patients", value: "0", icon: Building2, color: "bg-green-500/10 text-green-500" },
    { label: "Pending Rx", value: "0", icon: HeartPulse, color: "bg-orange-500/10 text-orange-500" },
  ])

  useEffect(() => {
    api.get<{ myAppointmentsToday?: number; myAppointmentsUpcoming?: number; myPatientsCount?: number; pendingPrescriptions?: number }>("/dashboard/stats")
      .then((res) => {
        if (res.success && res.data) {
          const d = res.data
          setStats([
            { label: "Today's Appointments", value: String(d.myAppointmentsToday ?? 0), icon: Calendar, color: "bg-blue-500/10 text-blue-500" },
            { label: "Upcoming", value: String(d.myAppointmentsUpcoming ?? 0), icon: Users, color: "bg-purple-500/10 text-purple-500" },
            { label: "My Patients", value: String(d.myPatientsCount ?? 0), icon: Building2, color: "bg-green-500/10 text-green-500" },
            { label: "Pending Rx", value: String(d.pendingPrescriptions ?? 0), icon: HeartPulse, color: "bg-orange-500/10 text-orange-500" },
          ])
        }
      })
      .catch(() => {})
  }, [])

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {stats.map((stat) => (
        <Card key={stat.label} className="border-none shadow-sm bg-white/50 backdrop-blur-sm hover:shadow-md transition-all duration-300 rounded-2xl group">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className={cn("p-3 rounded-xl transition-colors group-hover:bg-opacity-20", stat.color)}>
                <stat.icon className="w-5 h-5 line-height-none" />
              </div>
              <div>
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">{stat.label}</p>
                <p className="text-lg font-black text-foreground mt-0.5">{stat.value}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
