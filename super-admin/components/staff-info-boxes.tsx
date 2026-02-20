"use client"

import * as React from "react"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { api } from "@/lib/api"

export function StaffInfoBoxes() {
  const [stats, setStats] = React.useState<{ staffCount?: number; usersCount?: number }>({})

  React.useEffect(() => {
    api.get<{ staffCount?: number; usersCount?: number }>("/dashboard/stats").then((r) => setStats(r.data || {})).catch(() => {})
  }, [])

  const staffDisplay = stats.staffCount ?? stats.usersCount

  return (
    <div className="space-y-4">
      {/* Quick Actions */}
      <Card className="border-none bg-blue-50/50 shadow-none rounded-xl">
        <CardContent className="p-6">
          <h3 className="text-sm font-bold text-blue-800 mb-3">Quick Actions</h3>
          <ul className="space-y-2">
            <Link href="/staff/bulk-schedule-update">
              <li className="text-[11px] font-semibold text-blue-600 cursor-pointer hover:underline list-none">• Bulk Schedule Update</li>
            </Link>
            <li className="text-[11px] font-semibold text-blue-600 cursor-pointer hover:underline">• Export Staff List</li>
          </ul>
        </CardContent>
      </Card>

      {/* License Alerts */}
      <Card className="border-none bg-green-50/50 shadow-none rounded-xl">
        <CardContent className="p-6">
          <h3 className="text-sm font-bold text-green-800 mb-2">License Alerts</h3>
          <p className="text-[11px] font-semibold text-green-600 mb-2">View license status and expiry details</p>
          <p className="text-[11px] font-bold text-green-700 underline cursor-pointer">View Details</p>
        </CardContent>
      </Card>

      {/* Schedule Overview */}
      <Card className="border-none bg-purple-50/50 shadow-none rounded-xl">
        <CardContent className="p-6">
          <h3 className="text-sm font-bold text-purple-800 mb-2">Schedule Overview</h3>
          <p className="text-[11px] font-semibold text-purple-600 mb-2">{staffDisplay != null ? `${staffDisplay} staff` : "Staff"} — View schedule</p>
          <Link href="/staff/schedule-overview">
            <p className="text-[11px] font-bold text-purple-700 underline cursor-pointer">View Schedule</p>
          </Link>
        </CardContent>
      </Card>
    </div>
  )
}
