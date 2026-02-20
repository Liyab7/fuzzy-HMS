"use client"

import * as React from "react"
import { Card, CardContent } from "@/components/ui/card"
import { api } from "@/lib/api"
import { cn } from "@/lib/utils"

interface HospitalRow {
  _id?: string
  name?: string
  address?: { city?: string }
}

interface StatsData {
  hospitalsCount?: number
  usersCount?: number
  appointmentsToday?: number
  pendingClaims?: number
}

interface HospitalStats {
  membersCount?: number
  activeClaimsCount?: number
}

export function SuperAdminOverview() {
  const [stats, setStats] = React.useState<StatsData>({})
  const [hospitals, setHospitals] = React.useState<HospitalRow[]>([])
  const [statsMap, setStatsMap] = React.useState<Record<string, HospitalStats>>({})

  React.useEffect(() => {
    api.get<StatsData>("/dashboard/stats").then((r) => setStats(r.data || {})).catch(() => {})
    api.get<HospitalRow[]>("/hospitals").then((r) => setHospitals(Array.isArray(r.data) ? r.data : [])).catch(() => setHospitals([]))
  }, [])

  React.useEffect(() => {
    hospitals.forEach((h) => {
      if (!h._id) return
      api.get<HospitalStats>(`/hospitals/${h._id}/stats`).then((r) => setStatsMap((prev) => ({ ...prev, [h._id!]: r.data || {} }))).catch(() => {})
    })
  }, [hospitals])

  return (
    <div className="space-y-6">
      {/* Top Stats Cards */}
      <div className="grid grid-cols-1 gap-4">
        <MiniStatCard label="Total Hospitals" value={String(stats.hospitalsCount ?? "—")} />
        <MiniStatCard label="Health Care Workers" value={String(stats.usersCount ?? "—")} />
        <MiniStatCard label="Total Health Fund" value="—" valueColor="text-[#6D28D9]" />
        <MiniStatCard label="Active Claims" value={String(stats.pendingClaims ?? "—")} valueColor="text-[#F59E0B]" />
        <MiniStatCard label="Appointments Today" value={String(stats.appointmentsToday ?? "—")} />
      </div>

      {/* Hospital Network Overview Table */}
      <div className="space-y-4 pt-4">
        <h2 className="text-[15px] font-bold text-gray-900 px-1">Hospital Network Overview</h2>
        <Card className="border border-gray-100 shadow-sm rounded-lg overflow-hidden">
          <CardContent className="p-0">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50/50 border-b border-gray-100">
                  <th className="py-3 px-6 text-[11px] font-bold text-gray-500 uppercase tracking-wider">Hospital</th>
                  <th className="py-3 px-6 text-[11px] font-bold text-gray-500 uppercase tracking-wider">Location</th>
                  <th className="py-3 px-6 text-[11px] font-bold text-gray-500 uppercase tracking-wider">Members</th>
                  <th className="py-3 px-6 text-[11px] font-bold text-gray-500 uppercase tracking-wider">Total balance</th>
                  <th className="py-3 px-6 text-[11px] font-bold text-gray-500 uppercase tracking-wider">Active Claims</th>
                  <th className="py-3 px-6 text-[11px] font-bold text-gray-500 uppercase tracking-wider">Performance</th>
                  <th className="py-3 px-6 text-[11px] font-bold text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {hospitals.length === 0 && (
                  <tr><td colSpan={7} className="py-12 text-center text-gray-500">No hospitals found</td></tr>
                )}
                {hospitals.map((hospital) => {
                  const s = statsMap[hospital._id!]
                  return (
                    <tr key={hospital._id} className="hover:bg-gray-50/50">
                      <td className="py-4 px-6 text-[13px] font-medium text-gray-700">{hospital.name || "—"}</td>
                      <td className="py-4 px-6 text-[13px] text-gray-500">{hospital.address?.city || "—"}</td>
                      <td className="py-4 px-6 text-[13px] text-gray-700">{s?.membersCount != null ? String(s.membersCount) : "—"}</td>
                      <td className="py-4 px-6 text-[13px] text-gray-700">—</td>
                      <td className="py-4 px-6 text-[13px] text-blue-500 font-bold">{s?.activeClaimsCount != null ? String(s.activeClaimsCount) : "—"}</td>
                      <td className="py-4 px-6">
                        <div className="w-12 h-6 rounded-md bg-green-50 border border-green-100 flex items-center justify-center">
                          <span className="text-[10px] font-bold text-green-600">—</span>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <button className="text-[12px] font-bold text-blue-500 hover:underline">View Profile</button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>

      {/* Trends Sections - Replicating the simple style from the mockup */}
      <div className="space-y-6 pt-4 px-1">
        <div className="space-y-3">
          <h2 className="text-[15px] font-bold text-gray-900 border-b border-gray-100 pb-2">National Disease Trends</h2>
          <div className="space-y-2 py-2">
             <TrendItem dotColor="bg-red-500" label="Malaria" count="14,432 cases" trend="+5%" />
             <TrendItem dotColor="bg-red-500" label="Diabetes" count="5,234 cases" trend="+18%" />
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-[15px] font-bold text-gray-900 border-b border-gray-100 pb-2">Member Growth Trend</h2>
          <div className="space-y-4 py-2">
            <GrowthBar label="Jan 2024" value={45} count="4,976" barColor="bg-blue-300" />
            <GrowthBar label="Jan 2025" value={65} count="6,478" barColor="bg-blue-500" />
            <GrowthBar label="T.Total" value={95} count="91,430" barColor="bg-green-500" />
          </div>
        </div>
      </div>
    </div>
  )
}

function MiniStatCard({ label, value, valueColor = "text-blue-500" }: { label: string, value: string, valueColor?: string }) {
  return (
    <Card className="border border-gray-100 shadow-[0_1px_2px_rgba(0,0,0,0.05)] rounded-md">
      <CardContent className="p-4 py-3 flex flex-col gap-1">
        <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">{label}</span>
        <span className={cn("text-[18px] font-black tracking-tight", valueColor)}>{value}</span>
      </CardContent>
    </Card>
  )
}

function TrendItem({ dotColor, label, count, trend }: { dotColor: string, label: string, count: string, trend: string }) {
  return (
    <div className="flex items-center justify-between group">
      <div className="flex items-center gap-3">
        <div className={cn("w-2 h-2 rounded-full", dotColor)} />
        <div className="flex flex-col">
          <span className="text-[12px] font-bold text-gray-600 tracking-tight">{label}</span>
          <span className="text-[11px] font-medium text-gray-400 uppercase tracking-tighter cursor-pointer group-hover:text-primary">{label}</span>
        </div>
      </div>
      <div className="flex items-center gap-4">
        <span className="text-[12px] font-bold text-gray-700">{count}</span>
        <span className="text-[11px] font-bold text-red-500">{trend}</span>
      </div>
    </div>
  )
}

function GrowthBar({ label, value, count, barColor }: { label: string, value: number, count: string, barColor: string }) {
  return (
    <div className="space-y-1.5 group">
      <div className="flex items-center justify-between">
        <span className="text-[12px] font-bold text-gray-500">{label}</span>
        <span className="text-[12px] font-black text-gray-800">{count}</span>
      </div>
      <div className="h-1.5 w-full bg-gray-50 rounded-full overflow-hidden">
        <div 
          className={cn("h-full rounded-full transition-all duration-1000", barColor)} 
          style={{ width: `${value}%` }} 
        />
      </div>
    </div>
  )
}
