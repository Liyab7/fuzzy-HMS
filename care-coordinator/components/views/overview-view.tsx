"use client"

import * as React from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Plus } from "lucide-react"
import { api } from "@/lib/api"

interface OverviewViewProps {
  onQuickAction: (action: string) => void
}

interface StatsData {
  myTasksPending?: number
  myTasksToday?: number
  programsCount?: number
  unreadNotifications?: number
}

export function OverviewView({ onQuickAction }: OverviewViewProps) {
  const [stats, setStats] = React.useState<StatsData>({})

  React.useEffect(() => {
    api.get<StatsData>("/dashboard/stats").then((r) => setStats(r.data || {})).catch(() => {})
  }, [])

  return (
    <div className="space-y-8">
      {/* Stats Grid */}
      <div className="grid grid-cols-4 gap-6">
        <StatsCard 
          label="Tasks Pending" 
          value={String(stats.myTasksPending ?? "—")} 
          trend="To complete" 
        />
        <StatsCard 
          label="Tasks Today" 
          value={String(stats.myTasksToday ?? "—")} 
          trend="Due today" 
        />
        <StatsCard 
          label="Active Programs" 
          value={String(stats.programsCount ?? "—")} 
          trend="Wellness" 
        />
        <StatsCard 
          label="Unread Notifications" 
          value={String(stats.unreadNotifications ?? "—")} 
          trend="Alerts" 
        />
      </div>

      {/* Quick Actions */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-gray-800">Quick Actions</h2>
        <div className="grid grid-cols-4 gap-6">
          <ActionCard label="New Program" onClick={() => onQuickAction('program')} />
          <ActionCard label="Add Task" onClick={() => onQuickAction('task')} />
          <ActionCard label="New Reward" onClick={() => onQuickAction('reward')} />
          <ActionCard label="Upload Resource" onClick={() => onQuickAction('resource')} />
        </div>
      </div>

      {/* Recent Activity */}
      <RecentActivitySection />
    </div>
  )
}

function StatsCard({ label, value, trend }: { label: string, value: string, trend: string }) {
  return (
    <Card className="shadow-sm border-gray-100">
      <CardContent className="p-6 space-y-2">
        <p className="text-sm font-medium text-gray-500">{label}</p>
        <p className="text-3xl font-bold text-gray-900">{value}</p>
        <p className="text-sm font-medium text-primary">{trend}</p>
      </CardContent>
    </Card>
  )
}

function ActionCard({ label, onClick }: { label: string, onClick?: () => void }) {
  return (
    <button 
      onClick={onClick}
      className="h-32 rounded-xl border-2 border-dashed border-gray-200 bg-gray-50/50 hover:bg-gray-50 flex flex-col items-center justify-center gap-3 transition-colors group"
    >
      <div className="w-8 h-8 rounded-full bg-white border border-gray-200 flex items-center justify-center group-hover:scale-110 transition-transform">
        <Plus className="w-5 h-5 text-primary" />
      </div>
      <span className="text-sm font-medium text-gray-600">{label}</span>
    </button>
  )
}

function ActivityItem({ text, time }: { text: string; time: string }) {
  return (
    <div className="space-y-1">
      <p className="text-gray-800 font-medium">{text}</p>
      <p className="text-sm text-gray-400">{time}</p>
    </div>
  )
}

interface ActivityRecord {
  _id?: string
  activityType?: string
  completedAt?: string
  createdAt?: string
  program?: { name?: string }
  participant?: { firstName?: string; lastName?: string }
}

function formatRelative(d?: string) {
  if (!d) return "—"
  const diff = Math.floor((Date.now() - new Date(d).getTime()) / 60000)
  if (diff < 1) return "Just now"
  if (diff < 60) return `${diff} min ago`
  const h = Math.floor(diff / 60)
  if (h < 24) return `${h} hour${h > 1 ? "s" : ""} ago`
  const d2 = Math.floor(h / 24)
  return `${d2} day${d2 > 1 ? "s" : ""} ago`
}

function RecentActivitySection() {
  const [activities, setActivities] = React.useState<ActivityRecord[]>([])
  const [programs, setPrograms] = React.useState<{ _id?: string; name?: string; participants?: unknown[] }[]>([])

  React.useEffect(() => {
    Promise.all([
      api.get<ActivityRecord[]>("/wellness/activities?limit=10").then((r) => (Array.isArray(r.data) ? r.data : [])),
      api.get<{ _id?: string; name?: string; participants?: unknown[] }[]>("/wellness/programs").then((r) =>
        Array.isArray(r.data) ? r.data : []
      ),
    ])
      .then(([acts, progs]) => {
        setActivities(acts)
        setPrograms(Array.isArray(progs) ? progs : [])
      })
      .catch(() => {})
  }, [])

  const programItems = programs.slice(0, 3).map((p: { _id?: string; name?: string; participants?: unknown[] }) => ({
    text: `${p.participants?.length ?? 0} patients enrolled in ${p.name || "Program"}`,
    time: "—",
  }))
  const activityItems = activities.map((a: ActivityRecord) => ({
    text: `${[a.participant?.firstName, a.participant?.lastName].filter(Boolean).join(" ") || "Patient"} completed ${a.activityType || "activity"}${a.program?.name ? ` in ${a.program.name}` : ""}`,
    time: formatRelative(a.completedAt || a.createdAt),
  }))
  const items = [...activityItems, ...programItems].slice(0, 8)

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <h2 className="text-lg font-semibold text-gray-800 mb-6">Recent Activity</h2>
      <div className="space-y-8">
        {items.length === 0 && <p className="text-gray-500 text-sm">No recent activity</p>}
        {items.map((item, i) => (
          <ActivityItem key={i} text={item.text} time={item.time} />
        ))}
      </div>
    </div>
  )
}
