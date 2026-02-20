"use client"

import * as React from "react"
import { Search } from "lucide-react"
import { Topbar } from "@/components/topbar"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { ReassignModal } from "@/components/appointments/reassign-modal"
import { api } from "@/lib/api"
import Link from "next/link"

interface AptRow {
  _id?: string
  appointmentTime?: string
  reason?: string
  type?: string
  status?: string
  patient?: { firstName?: string; lastName?: string }
  doctor?: { firstName?: string; lastName?: string }
  department?: { name?: string }
}

export default function AppointmentsPage() {
  const [isReassignModalOpen, setIsReassignModalOpen] = React.useState(false)
  const [selectedAppointment, setSelectedAppointment] = React.useState<AptRow | null>(null)
  const [appointments, setAppointments] = React.useState<AptRow[]>([])
  const [stats, setStats] = React.useState({ myAppointmentsToday: 0, myAppointmentsUpcoming: 0, myPatientsCount: 0, pendingPrescriptions: 0 })
  const [statusFilter, setStatusFilter] = React.useState("")

  React.useEffect(() => {
    api.get<{ myAppointmentsToday?: number; myAppointmentsUpcoming?: number; myPatientsCount?: number; pendingPrescriptions?: number }>("/dashboard/stats")
      .then((r) => r.success && r.data && setStats(r.data as typeof stats))
      .catch(() => {})
  }, [])

  React.useEffect(() => {
    const params = new URLSearchParams()
    if (statusFilter) params.set("status", statusFilter)
    params.set("limit", "50")
    api.get<{ appointments?: AptRow[] }>(`/appointments?${params}`)
      .then((r) => setAppointments(r.data?.appointments || []))
      .catch(() => {})
  }, [statusFilter])

  const handleReassignOpen = (apt: AptRow) => {
    setSelectedAppointment(apt)
    setIsReassignModalOpen(true)
  }

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Topbar />

      <div className="p-8 space-y-8">
        {/* Stats Row */}
        <div className="grid grid-cols-4 gap-6">
          <Card className="border border-border/40 shadow-none rounded-2xl bg-white">
            <CardContent className="p-6">
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">Today Appointments</p>
              <h3 className="text-2xl font-black text-foreground">{stats.myAppointmentsToday}</h3>
            </CardContent>
          </Card>
          <Card className="border border-border/40 shadow-none rounded-2xl bg-white">
            <CardContent className="p-6">
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">Upcoming</p>
              <h3 className="text-2xl font-black text-foreground">{stats.myAppointmentsUpcoming}</h3>
            </CardContent>
          </Card>
          <Card className="border border-border/40 shadow-none rounded-2xl bg-white">
            <CardContent className="p-6">
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">My Patients</p>
              <h3 className="text-2xl font-black text-foreground">{stats.myPatientsCount}</h3>
            </CardContent>
          </Card>
          <Card className="border border-border/40 shadow-none rounded-2xl bg-white">
            <CardContent className="p-6">
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">Pending Rx</p>
              <h3 className="text-2xl font-black text-foreground">{stats.pendingPrescriptions}</h3>
            </CardContent>
          </Card>
        </div>

        {/* Filters and Table Card */}
        <Card className="border border-border/40 shadow-none rounded-2xl bg-white overflow-hidden">
          <div className="p-6 border-b border-border/40 bg-white/50 space-y-6">
            <div className="flex items-center gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input 
                  placeholder="Search Patient, Doctor..." 
                  className="pl-11 bg-white border border-border/60 rounded-xl h-12 shadow-none focus-visible:ring-1 focus-visible:ring-primary/20 transition-all font-medium"
                />
              </div>
              <Select>
                <SelectTrigger className="w-64 bg-white border border-border/60 rounded-xl h-12 shadow-none font-bold text-muted-foreground text-sm uppercase tracking-wider">
                  <SelectValue placeholder="All Department" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-border/40 shadow-xl">
                  <SelectItem value="all">All Department</SelectItem>
                  <SelectItem value="cardio">Cardiology</SelectItem>
                </SelectContent>
              </Select>
              <Select value={statusFilter || "all"} onValueChange={(v) => setStatusFilter(v === "all" ? "" : v)}>
                <SelectTrigger className="w-64 bg-white border border-border/60 rounded-xl h-12 shadow-none font-bold text-muted-foreground text-sm uppercase tracking-wider">
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-border/40 shadow-xl">
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="confirmed">Confirmed</SelectItem>
                  <SelectItem value="in-progress">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Table>
            <TableHeader className="bg-muted/10">
              <TableRow className="hover:bg-transparent border-border/40">
                <TableHead className="py-5 px-6 font-black text-[10px] uppercase tracking-wider text-foreground">Time</TableHead>
                <TableHead className="py-5 px-6 font-black text-[10px] uppercase tracking-wider text-foreground">Patient</TableHead>
                <TableHead className="py-5 px-6 font-black text-[10px] uppercase tracking-wider text-foreground">Doctor</TableHead>
                <TableHead className="py-5 px-6 font-black text-[10px] uppercase tracking-wider text-foreground">Department</TableHead>
                <TableHead className="py-5 px-6 font-black text-[10px] uppercase tracking-wider text-foreground">Type</TableHead>
                <TableHead className="py-5 px-6 font-black text-[10px] uppercase tracking-wider text-foreground text-center">Status</TableHead>
                <TableHead className="py-5 px-6 font-black text-[10px] uppercase tracking-wider text-foreground text-center">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {appointments.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="py-8 text-center text-muted-foreground">No appointments found</TableCell>
                </TableRow>
              )}
              {appointments.map((apt) => {
                const patientName = apt.patient ? `${apt.patient.firstName || ""} ${apt.patient.lastName || ""}`.trim() || "—"
                const doctorName = apt.doctor ? `Dr. ${apt.doctor.firstName || ""} ${apt.doctor.lastName || ""}`.trim() || "—"
                return (
                <TableRow key={apt._id} className="hover:bg-primary/[0.01] border-border/40 transition-colors">
                  <TableCell className="py-4 px-6 font-bold text-sm">{apt.appointmentTime || "—"}</TableCell>
                  <TableCell className="py-4 px-6">
                    <Link href={`/appointments/${apt._id}`} className="flex flex-col hover:text-primary">
                      <h4 className="font-bold text-sm text-foreground leading-none">{patientName}</h4>
                      <p className="text-[10px] font-medium text-muted-foreground mt-1">{apt.reason || "—"}</p>
                    </Link>
                  </TableCell>
                  <TableCell className="py-4 px-6 font-bold text-sm text-muted-foreground">{doctorName}</TableCell>
                  <TableCell className="py-4 px-6">
                    <span className="font-bold text-sm text-muted-foreground">{apt.department?.name || "—"}</span>
                  </TableCell>
                  <TableCell className="py-4 px-6">
                    <span className="font-bold text-sm text-muted-foreground">{apt.type || "—"}</span>
                  </TableCell>
                  <TableCell className="py-4 px-6 text-center">
                    <span className="font-bold text-[10px] uppercase">{apt.status || "—"}</span>
                  </TableCell>
                  <TableCell className="py-4 px-6 text-center">
                    <Link href={`/appointments/${apt._id}`}>
                      <Button variant="outline" className="h-8 bg-blue-50 text-blue-600 border-none font-bold text-[10px] uppercase tracking-wider px-3 rounded-lg hover:bg-blue-100 shadow-none">
                        View
                      </Button>
                    </Link>
                  </TableCell>
                  <TableCell className="py-4 px-6 text-center">
                    <Button 
                      onClick={() => handleReassignOpen(apt)}
                      variant="outline" 
                      className="h-8 bg-blue-50 text-blue-600 border-none font-bold text-[10px] uppercase tracking-wider px-3 rounded-lg hover:bg-blue-100 shadow-none"
                    >
                      Reassign
                    </Button>
                  </TableCell>
                </TableRow>
              )})}
            </TableBody>
          </Table>
        </Card>
      </div>

      <ReassignModal 
        isOpen={isReassignModalOpen} 
        onOpenChange={setIsReassignModalOpen} 
        appointment={selectedAppointment} 
        onReassigned={() => { const p = new URLSearchParams(); if (statusFilter) p.set("status", statusFilter); p.set("limit", "50"); api.get<{ appointments?: AptRow[] }>(`/appointments?${p}`).then((r) => setAppointments(r.data?.appointments || [])).catch(() => {}); }}
      />
    </div>
  )
}
