"use client"

import * as React from "react"
import { Card, CardContent } from "@/components/ui/card"
import { api } from "@/lib/api"
import { cn } from "@/lib/utils"

interface AuditLog {
  _id?: string
  action?: string
  resource?: string
  resourceId?: string
  user?: { firstName?: string; lastName?: string; role?: string }
  createdAt?: string
}

function formatTimeAgo(dateStr: string) {
  if (!dateStr) return "—"
  const d = new Date(dateStr)
  const now = new Date()
  const diffMs = now.getTime() - d.getTime()
  const mins = Math.floor(diffMs / 60000)
  const hours = Math.floor(mins / 60)
  const days = Math.floor(hours / 24)
  if (days > 0) return `${days} day${days > 1 ? "s" : ""} ago`
  if (hours > 0) return `${hours} hour${hours > 1 ? "s" : ""} ago`
  if (mins > 0) return `${mins} min${mins > 1 ? "s" : ""} ago`
  return "Just now"
}

export function ComplianceSecurityView() {
  const [logs, setLogs] = React.useState<AuditLog[]>([])

  const [accessUsers, setAccessUsers] = React.useState<{ _id?: string; firstName?: string; lastName?: string; lastLogin?: string; lastLoginLocation?: string; failedLoginAttempts?: number }[]>([])

  React.useEffect(() => {
    api.get<{ logs?: AuditLog[] }>("/audit-logs?limit=20")
      .then((r) => setLogs(Array.isArray(r.data?.logs) ? r.data.logs : []))
      .catch(() => setLogs([]))
    api.get<{ users?: { _id?: string; firstName?: string; lastName?: string; lastLogin?: string; lastLoginLocation?: string; failedLoginAttempts?: number }[] }>("/users?limit=20")
      .then((r) => setAccessUsers(Array.isArray(r.data?.users) ? r.data.users : []))
      .catch(() => setAccessUsers([]))
  }, [])

  const formatLastLogin = (d?: string) => d ? new Date(d).toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" }) : "—"

  return (
    <div className="space-y-6">
      <Card className="border border-gray-100 shadow-sm rounded-lg overflow-hidden">
        <CardContent className="p-0">
          <div className="p-6 border-b border-gray-50 flex items-center justify-between">
            <h3 className="text-[14px] font-bold text-[#1A335E]">System Activity Logs</h3>
          </div>
          <div className="divide-y divide-gray-50">
            {logs.length === 0 && (
              <div className="p-12 text-center text-gray-500">No activity logs yet</div>
            )}
            {logs.map((log) => {
              const userStr = log.user ? `${[log.user.firstName, log.user.lastName].filter(Boolean).join(" ")} (${log.user.role || ""})` : "System"
              return (
                <ActivityLogRow 
                  key={log._id}
                  title={`${log.action || "Action"} on ${log.resource || "resource"}`} 
                  subtitle={`by ${userStr}`} 
                  time={formatTimeAgo(log.createdAt || "")} 
                />
              )
            })}
        </CardContent>
      </Card>

      <Card className="border border-gray-100 shadow-sm rounded-lg overflow-hidden">
        <CardContent className="p-0">
          <div className="p-6 border-b border-gray-50">
            <h3 className="text-[14px] font-bold text-[#1A335E]">User Access Monitoring</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50/50 border-b border-gray-100">
                  <th className="py-3 px-6 text-[11px] font-bold text-gray-500 uppercase tracking-wider">User</th>
                  <th className="py-3 px-6 text-[11px] font-bold text-gray-500 uppercase tracking-wider">Last Login</th>
                  <th className="py-3 px-6 text-[11px] font-bold text-gray-500 uppercase tracking-wider">Location</th>
                  <th className="py-3 px-6 text-[11px] font-bold text-gray-500 uppercase tracking-wider">Failed Attempts</th>
                  <th className="py-3 px-6 text-[11px] font-bold text-gray-500 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {accessUsers.length === 0 && (
                  <tr><td colSpan={5} className="py-8 text-center text-gray-500">No users</td></tr>
                )}
                {accessUsers.map((u) => (
                  <AccessMonitoringRow 
                    key={u._id}
                    user={[u.firstName, u.lastName].filter(Boolean).join(" ") || "—"} 
                    lastLogin={formatLastLogin(u.lastLogin)} 
                    location={u.lastLoginLocation || "—"} 
                    failedAttempts={String(u.failedLoginAttempts ?? 0)} 
                    status="Normal" 
                  />
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function ActivityLogRow({ title, subtitle, time }: { title: string, subtitle: string, time: string }) {
  return (
    <div className="p-6 flex items-start justify-between group hover:bg-gray-50/50 transition-colors">
      <div className="flex flex-col gap-1">
        <span className="text-[13px] font-bold text-gray-800">{title}</span>
        <span className="text-[12px] text-gray-400 font-medium">{subtitle}</span>
      </div>
      <span className="text-[11px] text-gray-400 font-medium">{time}</span>
    </div>
  )
}

function AccessMonitoringRow({ user, lastLogin, location, failedAttempts, status }: { user: string, lastLogin: string, location: string, failedAttempts: string, status: string }) {
  return (
    <tr className="hover:bg-gray-50/50 transition-colors">
      <td className="py-4 px-6 text-[12px] font-medium text-gray-700">{user}</td>
      <td className="py-4 px-6 text-[12px] text-gray-500 font-medium">{lastLogin}</td>
      <td className="py-4 px-6 text-[12px] text-gray-500 font-medium">{location}</td>
      <td className="py-4 px-6 text-[12px] text-gray-500 font-medium">{failedAttempts}</td>
      <td className="py-4 px-6">
        <span className="px-3 py-0.5 rounded-md bg-green-50 border border-green-100 text-[10px] font-bold text-green-500 uppercase">
          {status}
        </span>
      </td>
    </tr>
  )
}
