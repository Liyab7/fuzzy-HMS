"use client"

import * as React from "react"
import { Card, CardContent } from "@/components/ui/card"
import { api } from "@/lib/api"

interface StatsData {
  myAppointmentsToday?: number
  myAppointmentsUpcoming?: number
  myPatientsCount?: number
  pendingPrescriptions?: number
}

export default function AnalyticsPage() {
  const [stats, setStats] = React.useState<StatsData>({})

  React.useEffect(() => {
    api.get<StatsData>("/dashboard/stats").then((r) => setStats(r.data || {})).catch(() => {})
  }, [])

  return (
    <div className="flex flex-col min-h-screen bg-[#F8FAFC]">
      <div className="p-8 max-w-[1200px] mx-auto w-full space-y-8">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">Analytics</h1>
          <p className="text-[14px] text-gray-500 mt-1">Your practice metrics</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="border border-gray-100 shadow-sm rounded-xl">
            <CardContent className="p-6">
              <p className="text-[11px] font-bold text-gray-500 uppercase">Appointments Today</p>
              <p className="text-2xl font-black text-gray-900 mt-1">{String(stats.myAppointmentsToday ?? "—")}</p>
            </CardContent>
          </Card>
          <Card className="border border-gray-100 shadow-sm rounded-xl">
            <CardContent className="p-6">
              <p className="text-[11px] font-bold text-gray-500 uppercase">Upcoming</p>
              <p className="text-2xl font-black text-gray-900 mt-1">{String(stats.myAppointmentsUpcoming ?? "—")}</p>
            </CardContent>
          </Card>
          <Card className="border border-gray-100 shadow-sm rounded-xl">
            <CardContent className="p-6">
              <p className="text-[11px] font-bold text-gray-500 uppercase">My Patients</p>
              <p className="text-2xl font-black text-gray-900 mt-1">{String(stats.myPatientsCount ?? "—")}</p>
            </CardContent>
          </Card>
          <Card className="border border-gray-100 shadow-sm rounded-xl">
            <CardContent className="p-6">
              <p className="text-[11px] font-bold text-gray-500 uppercase">Pending Prescriptions</p>
              <p className="text-2xl font-black text-gray-900 mt-1">{String(stats.pendingPrescriptions ?? "—")}</p>
            </CardContent>
          </Card>
        </div>
        <Card className="border border-gray-100 shadow-sm rounded-xl">
          <CardContent className="p-8 text-center text-gray-500">
            Advanced analytics and system-wide reports are available to administrators.
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
