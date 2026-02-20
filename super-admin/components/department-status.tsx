"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { api } from "@/lib/api"

interface StatusItemProps {
  label: string
  value: string | number
  color?: string
  dot?: boolean
}

function StatusItem({ label, value, color = "text-foreground", dot, showBorder }: StatusItemProps & { showBorder?: boolean }) {
  return (
    <div className={`flex items-center justify-between py-2 ${showBorder ? "border-b border-border/50" : ""}`}>
      <div className="flex items-center gap-2">
        <div className={`w-2 h-2 rounded-full ${dot ? color.replace('text', 'bg') : 'bg-transparent'}`} />
        <span className="text-sm font-semibold text-muted-foreground">{label}</span>
      </div>
      <span className={`text-sm font-bold ${color}`}>{value}</span>
    </div>
  )
}

interface DeptStats {
  staffCount?: number
  labPending?: number
  labCompletedToday?: number
  pharmacyPending?: number
  pharmacyCompletedToday?: number
}

export function DepartmentStatus() {
  const [stats, setStats] = React.useState<DeptStats | null>(null)

  React.useEffect(() => {
    api.get<DeptStats>("/dashboard/department-stats").then((r) => setStats(r.data || null)).catch(() => setStats(null))
  }, [])

  const staffCount = stats?.staffCount ?? "—"
  const labPending = stats?.labPending ?? "—"
  const labCompleted = stats?.labCompletedToday ?? "—"
  const labTotal = typeof stats?.labPending === "number" && typeof stats?.labCompletedToday === "number" ? stats.labPending + stats.labCompletedToday : "—"
  const pharmacyPending = stats?.pharmacyPending ?? "—"
  const pharmacyCompleted = stats?.pharmacyCompletedToday ?? "—"
  const pharmacyTotal = typeof stats?.pharmacyPending === "number" && typeof stats?.pharmacyCompletedToday === "number" ? stats.pharmacyPending + stats.pharmacyCompletedToday : "—"

  return (
    <div className="space-y-6">
      <h2 className="text-lg font-bold px-1">Department Status</h2>
      
      <Card className="border border-border/40 shadow-none rounded-xl">
        <CardHeader className="px-6 ">
          <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Doctors Status</CardTitle>
        </CardHeader>
        <CardContent className="px-6 ">
          <StatusItem label="Online" value="—" color="text-green-500" dot showBorder />
          <StatusItem label="Offline" value="—" color="text-gray-400" dot />
          <div className="mt-2 pt-2 border-t border-border flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2" />
              <span className="text-sm font-black">Total</span>
            </div>
            <span className="text-sm font-black">{staffCount}</span>
          </div>
        </CardContent>
      </Card>

      <Card className="border border-border/40 shadow-none rounded-xl">
        <CardHeader className="px-6 ">
          <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Lab Tests</CardTitle>
        </CardHeader>
        <CardContent className="px-6 ">
          <StatusItem label="Pending" value={labPending} color="text-orange-500" showBorder />
          <StatusItem label="Completed" value={labCompleted} color="text-green-500" />
          <div className="mt-2 pt-2 border-t border-border flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2" />
              <span className="text-sm font-black">Today's Total</span>
            </div>
            <span className="text-sm font-black">{labTotal}</span>
          </div>
        </CardContent>
      </Card>

      <Card className="border border-border/40 shadow-none rounded-xl">
        <CardHeader className="px-6 ">
          <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Pharmacy Orders</CardTitle>
        </CardHeader>
        <CardContent className="px-6 ">
          <StatusItem label="Pending" value={pharmacyPending} color="text-orange-500" showBorder />
          <StatusItem label="Completed" value={pharmacyCompleted} color="text-green-500" />
          <div className="mt-2 pt-2 border-t border-border flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2" />
              <span className="text-sm font-black">Today's Total</span>
            </div>
            <span className="text-sm font-black">{pharmacyTotal}</span>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
