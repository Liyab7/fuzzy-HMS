"use client"

import * as React from "react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { api } from "@/lib/api"

interface AptRow {
  _id?: string
  patient?: { firstName?: string; lastName?: string }
  doctor?: { firstName?: string; lastName?: string }
  appointmentTime?: string
  status?: string
}

function statusColor(s: string) {
  if (s === "pending" || s === "confirmed") return "bg-orange-100 text-orange-600 hover:bg-orange-200"
  if (s === "in-progress") return "bg-green-100 text-green-600 hover:bg-green-200"
  if (s === "completed") return "bg-blue-100 text-blue-600 hover:bg-blue-200"
  return "bg-gray-100 text-gray-600"
}

export function RecentAppointments() {
  const [appointments, setAppointments] = React.useState<AptRow[]>([])

  React.useEffect(() => {
    const today = new Date().toISOString().slice(0, 10)
    api.get<{ appointments?: AptRow[] }>(`/appointments?startDate=${today}&endDate=${today}&limit=10`)
      .then((r) => setAppointments(Array.isArray(r.data?.appointments) ? r.data.appointments : []))
      .catch(() => setAppointments([]))
  }, [])

  return (
    <Card className="border border-border/40 shadow-none rounded-xl">
      <CardHeader className="px-6 ">
        <CardTitle className="text-lg font-bold">Today's Appointments</CardTitle>
      </CardHeader>
      <CardContent className="px-6 space-y-3">
        {appointments.length === 0 && (
          <div className="py-8 text-center text-muted-foreground">No appointments today</div>
        )}
        {appointments.map((apt) => {
          const name = apt.patient ? [apt.patient.firstName, apt.patient.lastName].filter(Boolean).join(" ") : "—"
          const doctor = apt.doctor ? [apt.doctor.firstName, apt.doctor.lastName].filter(Boolean).join(" ") : "—"
          const details = `${doctor} • ${apt.appointmentTime || "—"}`
          return (
            <div key={apt._id} className="flex items-center justify-between p-4 bg-muted/30 rounded-2xl border border-border/20 hover:border-primary/20 transition-all hover:bg-white shadow-none">
              <div>
                <h4 className="font-bold text-foreground">{name}</h4>
                <p className="text-sm text-muted-foreground font-medium">{details}</p>
              </div>
              <Badge className={`rounded-xl px-4 py-1.5 border-none font-bold text-[10px] uppercase tracking-wider ${statusColor(apt.status || "")}`}>
                {apt.status || "—"}
              </Badge>
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}
