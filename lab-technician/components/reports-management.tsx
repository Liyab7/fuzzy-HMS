"use client"

import React, { useEffect, useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Calendar as CalendarIcon, Download, FileText, Filter } from "lucide-react"
import { api } from "@/lib/api"

interface StatsData {
  pendingRequests?: number
  sampleCollectedToday?: number
  resultsPendingApproval?: number
}

export function ReportsManagement() {
  const [stats, setStats] = useState<StatsData>({})

  useEffect(() => {
    api.get<StatsData>("/dashboard/stats").then((r) => setStats(r.data || {})).catch(() => {})
  }, [])

  const reportStats = [
    { title: "Pending Requests", value: String(stats.pendingRequests ?? "—"), description: "Awaiting processing", trend: "Lab requests", trendColor: "text-green-500" },
    { title: "Samples Today", value: String(stats.sampleCollectedToday ?? "—"), description: "Collected today", trend: "Samples", trendColor: "text-green-500" },
    { title: "Results Pending", value: String(stats.resultsPendingApproval ?? "—"), description: "Awaiting approval", trend: "Results", trendColor: "text-green-500" },
  ]
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-foreground">Reports & Analytics</h2>
        <Button className="bg-[#2563eb] hover:bg-blue-700 text-white font-bold rounded-lg px-6 h-11 flex items-center gap-2">
          Export Report
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {reportStats.map((stat, i) => (
          <Card key={i} className="p-6 border border-border/40 shadow-none bg-white rounded-xl space-y-2">
            <p className="text-sm font-medium text-gray-500">{stat.title}</p>
            <h3 className="text-2xl font-bold text-gray-900 leading-tight">{stat.value}</h3>
            <div className="space-y-0.5">
              <p className="text-[11px] text-gray-400 font-medium">{stat.description}</p>
              <p className={`text-[11px] font-bold ${stat.trendColor}`}>{stat.trend}</p>
            </div>
          </Card>
        ))}
      </div>

      {/* Filters Card */}
      <Card className="p-8 border border-border/40 shadow-none bg-white rounded-xl space-y-6">
        <div className="flex items-center gap-2 mb-2">
          <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider">Report Filters</h4>
        </div>
        
        <div className="space-y-4">
          <div className="relative">
            <Input className="h-11 rounded-lg bg-gray-50/50 border-gray-100 pr-10" placeholder="mm/dd/yyyy" />
            <CalendarIcon className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          </div>

          <div className="relative">
            <Input className="h-11 rounded-lg bg-gray-50/50 border-gray-100 pr-10" placeholder="mm/dd/yyyy" />
            <CalendarIcon className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          </div>

          <Input className="h-11 rounded-lg bg-gray-50/50 border-gray-100" placeholder="Test Type" />

          <Select>
            <SelectTrigger className="h-11 rounded-lg bg-gray-50/50 border-gray-100 text-gray-500 font-medium">
              <SelectValue placeholder="All Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-4 pt-4">
          <Button className="bg-[#22c55e] hover:bg-green-600 text-white font-bold rounded-lg px-8 h-10 shadow-none">
            Generate Report
          </Button>
          <Button variant="ghost" className="text-gray-400 hover:text-gray-600 font-bold px-0 h-auto flex items-center gap-2">
            Export Filtered Data
          </Button>
        </div>
      </Card>
    </div>
  )
}
