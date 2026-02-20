"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Video, User, Clock } from "lucide-react"
import { cn } from "@/lib/utils"
import Link from "next/link"
import { api } from "@/lib/api"

interface Apt { patient?: { firstName?: string; lastName?: string }; type?: string; status?: string; appointmentTime?: string; _id?: string }

export function TodaySchedule() {
  const [appointments, setAppointments] = React.useState<Apt[]>([])

  React.useEffect(() => {
    const today = new Date().toISOString().split("T")[0]
    api.get<{ appointments?: Apt[] }>(`/appointments?startDate=${today}&endDate=${today}&limit=10`)
      .then((r) => setAppointments(r.data?.appointments || []))
      .catch(() => {})
  }, [])

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-[14px] font-bold text-foreground">Today's Schedule</h3>
        <Button variant="link" className="text-primary text-[12px] font-bold p-0 h-auto">View All</Button>
      </div>
      <div className="space-y-3">
        {appointments.length === 0 && <p className="text-sm text-muted-foreground py-4">No appointments today</p>}
        {appointments.map((apt, i) => {
          const name = apt.patient ? `${apt.patient.firstName || ""} ${apt.patient.lastName || ""}`.trim() || "Patient" : "Patient"
          const isVirtual = apt.type === "video-call"
          return (
          <Link key={apt._id || i} href={`/appointments/${apt._id}`} className="block">
            <div className="flex items-center justify-between p-4 bg-white border border-border/40 rounded-xl hover:border-primary/20 transition-all cursor-pointer">
              <div className="flex items-center gap-4">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${name}-${i}`} />
                  <AvatarFallback>{name[0]}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-[14px] font-bold text-foreground">{name}</p>
                  <p className="text-[11px] text-muted-foreground font-medium">{isVirtual ? "Virtual" : "In-Person"}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-8">
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Clock className="w-3.5 h-3.5" />
                  <span className="text-[12px] font-bold">{apt.appointmentTime || "-"}</span>
                </div>
                
                <Badge variant="outline" className={cn(
                  "text-[10px] font-bold rounded-md px-3 py-1 min-w-[80px] flex justify-center",
                  apt.status === "confirmed" || apt.status === "in-progress" ? "bg-green-50 text-green-500 border-green-100" : "bg-orange-50 text-orange-500 border-orange-100"
                )}>
                  {apt.status || "pending"}
                </Badge>

                {isVirtual && (
                  <div className="w-8 h-8 rounded-lg bg-green-500 flex items-center justify-center">
                    <Video className="w-4 h-4 text-white" />
                  </div>
                )}
              </div>
            </div>
          </Link>
        )})}
      </div>
    </div>
  )
}

export function PatientQueue() {
  const [queue, setQueue] = React.useState<{ patientName?: string; status?: string; arrivalTime?: string }[]>([])

  React.useEffect(() => {
    api.get<{ visits?: { patientName?: string; status?: string; arrivalTime?: string }[] }>("/flow-board?status=arrived&limit=5")
      .then((r) => setQueue(r.data?.visits || []))
      .catch(() => api.get<{ visits?: { patientName?: string; status?: string }[] }>("/flow-board?status=waiting&limit=5").then((r) => setQueue(r.data?.visits || [])).catch(() => {}))
  }, [])

  const formatTime = (d?: string) => {
    if (!d) return ""
    const diff = Math.round((Date.now() - new Date(d).getTime()) / 60000)
    if (diff < 60) return `${diff} min ago`
    return `${Math.floor(diff / 60)}h ago`
  }

  return (
    <div className="space-y-4">
      <h3 className="text-[14px] font-bold text-foreground">Patient Queue (Live)</h3>
      <div className="space-y-3">
        {queue.length === 0 && <p className="text-sm text-muted-foreground py-4">No patients in queue</p>}
        {queue.map((v, i) => (
          <div key={i} className="flex items-center justify-between p-4 bg-white border border-border/40 rounded-xl hover:bg-muted/5 transition-colors">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-muted/20 flex items-center justify-center">
                <User className="w-5 h-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-[13px] font-bold text-foreground">{v.patientName || "Patient"}</p>
                <p className="text-[11px] text-muted-foreground font-medium">{v.status === "arrived" ? "Checked In" : v.status === "waiting" ? "In Waiting Room" : v.status || "-"}</p>
              </div>
            </div>
            <span className="text-[11px] bg-blue-50 text-blue-500 px-3 py-1 rounded-md font-bold">{formatTime(v.arrivalTime)}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export function Requests() {
  const [tasks, setTasks] = React.useState<{ title?: string; description?: string; updatedAt?: string; _id?: string }[]>([])

  React.useEffect(() => {
    api.get<{ tasks?: { title?: string; description?: string; updatedAt?: string; _id?: string }[] }>("/tasks?status=pending&limit=5")
      .then((r) => setTasks(r.data?.tasks || []))
      .catch(() => {})
  }, [])

  const formatTime = (d?: string) => {
    if (!d) return ""
    const diff = Math.round((Date.now() - new Date(d).getTime()) / 60000)
    if (diff < 60) return `${diff} mins ago`
    return `${Math.floor(diff / 60)}h ago`
  }

  return (
    <div className="space-y-4">
      <h3 className="text-[14px] font-bold text-foreground">Requests</h3>
      <div className="space-y-3">
        {tasks.length === 0 && <p className="text-sm text-muted-foreground py-4">No pending requests</p>}
        {tasks.map((t) => (
          <Link key={t._id} href={`/requests/family-doctor/${t._id}`} className="block">
            <div className="flex items-center justify-between p-5 bg-white border border-border/40 rounded-xl hover:border-primary/20 transition-all group">
              <div>
                <p className="text-[13px] font-bold text-foreground group-hover:text-primary transition-colors">{t.title || "Task"}</p>
                <p className="text-[11px] text-muted-foreground font-medium">{t.description || "-"}</p>
                <p className="text-[11px] text-muted-foreground/60 mt-1">{formatTime(t.updatedAt)}</p>
              </div>
              <div className="flex items-center gap-3">
                <Button variant="outline" className="h-9 px-6 text-[12px] font-bold text-red-500 border-red-100 hover:bg-red-50 rounded-lg bg-red-50/30">Decline</Button>
                <Button className="h-9 px-6 text-[12px] font-bold bg-green-500 hover:bg-green-600 rounded-lg">Accept</Button>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}

export function RecentUpdates() {
  const [notifications, setNotifications] = React.useState<{ title?: string; body?: string; createdAt?: string }[]>([])

  React.useEffect(() => {
    api.get<{ title?: string; body?: string; createdAt?: string }[] | { notifications?: unknown[] }>("/notifications")
      .then((r) => {
        const d = r.data
        setNotifications(Array.isArray(d) ? d : (d as { notifications?: unknown[] })?.notifications || [])
      })
      .catch(() => {})
  }, [])

  const formatTime = (d?: string) => {
    if (!d) return ""
    const diff = Math.round((Date.now() - new Date(d).getTime()) / 60000)
    if (diff < 60) return `${diff} mins ago`
    return `${Math.floor(diff / 60)}h ago`
  }

  const items = Array.isArray(notifications) ? notifications : []

  return (
    <div className="space-y-4">
      <h3 className="text-[14px] font-bold text-foreground">Recent Patient Updates</h3>
      <div className="space-y-3">
        {items.length === 0 && <p className="text-sm text-muted-foreground py-4">No recent updates</p>}
        {items.map((n, i) => (
          <div key={i} className="p-5 bg-white border border-border/40 rounded-xl space-y-2">
            <p className="text-[13px] font-bold text-foreground">{n.title || "Update"}</p>
            <p className="text-[11px] text-muted-foreground font-medium">{n.body || "-"}</p>
            <p className="text-[11px] text-muted-foreground/60">{formatTime(n.createdAt)}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
