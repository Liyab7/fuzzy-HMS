"use client"

import * as React from "react"
import { Card, CardContent } from "@/components/ui/card"
import { api } from "@/lib/api"
import { cn } from "@/lib/utils"

interface StatsData {
  hospitalsCount?: number
  usersCount?: number
  appointmentsToday?: number
  pendingClaims?: number
}

export function AnalyticsView() {
  const [stats, setStats] = React.useState<StatsData>({})

  React.useEffect(() => {
    api.get<StatsData>("/dashboard/stats").then((r) => setStats(r.data || {})).catch(() => {})
  }, [])

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <MetricCard 
          label="Hospitals" 
          value={String(stats.hospitalsCount ?? "—")} 
          trend="Total facilities" 
          trendColor="text-green-500" 
          valueColor="text-green-600"
        />
        <MetricCard 
          label="Pending Claims" 
          value={String(stats.pendingClaims ?? "—")} 
          trend="Awaiting approval" 
          trendColor="text-red-500" 
          valueColor="text-blue-500"
        />
        <MetricCard 
          label="Appointments Today" 
          value={String(stats.appointmentsToday ?? "—")} 
          trend="System-wide" 
          trendColor="text-purple-400" 
          valueColor="text-purple-500"
        />
      </div>

      <Card className="border border-gray-100 shadow-sm rounded-lg overflow-hidden">
        <CardContent className="p-0">
          <div className="p-6 border-b border-gray-50">
            <h3 className="text-[14px] font-bold text-[#1A335E]">Hospital Benchmarking</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50/50 border-b border-gray-100">
                  <th className="py-3 px-6 text-[11px] font-bold text-gray-500 uppercase tracking-wider">Metric</th>
                  <th className="py-3 px-6 text-[11px] font-bold text-gray-500 uppercase tracking-wider">Central</th>
                  <th className="py-3 px-6 text-[11px] font-bold text-gray-500 uppercase tracking-wider">East</th>
                  <th className="py-3 px-6 text-[11px] font-bold text-gray-500 uppercase tracking-wider">West</th>
                  <th className="py-3 px-6 text-[11px] font-bold text-gray-500 uppercase tracking-wider">Best Performer</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                <BenchmarkRow 
                  metric="Members Satisfaction" 
                  central="4.5/5" 
                  east="4.3/5" 
                  west="4.8/5" 
                  best="West" 
                />
                <BenchmarkRow 
                  metric="Claim Processing Time" 
                  central="4 days" 
                  east="5 days" 
                  west="6 days" 
                  best="West" 
                />
                <BenchmarkRow 
                  metric="Cost Efficiency" 
                  central="85%" 
                  east="40%" 
                  west="70%" 
                  best="West" 
                />
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function MetricCard({ label, value, trend, trendColor, valueColor }: { label: string, value: string, trend: string, trendColor: string, valueColor: string }) {
  return (
    <Card className="border border-gray-100 shadow-none rounded-lg bg-white p-6 h-28 flex flex-col justify-between">
      <span className="text-[12px] font-bold text-gray-500">{label}</span>
      <div className="flex flex-col gap-0.5">
        <span className={cn("text-[17px] font-black", valueColor)}>{value}</span>
        <span className={cn("text-[10px] font-bold uppercase tracking-tight", trendColor)}>{trend}</span>
      </div>
    </Card>
  )
}

function BenchmarkRow({ metric, central, east, west, best }: { metric: string, central: string, east: string, west: string, best: string }) {
  return (
    <tr className="hover:bg-gray-50/50 transition-colors">
      <td className="py-4 px-6 text-[13px] font-bold text-gray-700">{metric}</td>
      <td className="py-4 px-6 text-[13px] text-gray-500">{central}</td>
      <td className="py-4 px-6 text-[13px] text-gray-500">{east}</td>
      <td className="py-4 px-6 text-[13px] text-gray-500">{west}</td>
      <td className="py-4 px-6">
        <span className="px-3 py-1 rounded bg-orange-50 border border-orange-100 text-[10px] font-bold text-orange-400">
          {best}
        </span>
      </td>
    </tr>
  )
}
