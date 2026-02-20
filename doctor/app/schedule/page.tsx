"use client"

import * as React from "react"
import { 
  ChevronLeft, ChevronRight, Search, Plus, 
  Calendar as CalendarIcon, Clock, Phone, 
  X
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import { api, getMe } from "@/lib/api"

interface AptRow {
  _id?: string
  patient?: { firstName?: string; lastName?: string; phone?: string }
  appointmentTime?: string
  status?: string
  reason?: string
}

interface StatsData {
  myAppointmentsToday?: number
  myAppointmentsUpcoming?: number
}

export default function SchedulePage() {
  const [isModalOpen, setIsModalOpen] = React.useState(false)
  const [dateOffset, setDateOffset] = React.useState(0)
  const [appointments, setAppointments] = React.useState<AptRow[]>([])
  const [stats, setStats] = React.useState<StatsData>({})
  const [me, setMe] = React.useState<{ _id?: string; firstName?: string; lastName?: string } | null>(null)
  const [doctors, setDoctors] = React.useState<{ _id?: string; firstName?: string; lastName?: string }[]>([])

  const selectedDate = React.useMemo(() => {
    const d = new Date()
    d.setDate(d.getDate() + dateOffset)
    return d
  }, [dateOffset])

  const dateStr = selectedDate.toISOString().slice(0, 10)

  React.useEffect(() => {
    api.get<StatsData>("/dashboard/stats").then((r) => setStats(r.data || {})).catch(() => {})
    getMe().then(setMe)
    api.get<{ _id?: string; firstName?: string; lastName?: string }[]>("/users/role/DOCTOR")
      .then((r) => setDoctors(Array.isArray(r.data) ? r.data : []))
      .catch(() => setDoctors([]))
  }, [])

  React.useEffect(() => {
    api.get<{ appointments?: AptRow[] }>(`/appointments?startDate=${dateStr}&endDate=${dateStr}&limit=50`)
      .then((r) => setAppointments(Array.isArray(r.data?.appointments) ? r.data.appointments : []))
      .catch(() => setAppointments([]))
  }, [dateStr])

  const byStatus = React.useMemo(() => {
    const pending = appointments.filter((a) => a.status === "pending" || a.status === "confirmed")
    const confirmed = appointments.filter((a) => a.status === "confirmed")
    const inProgress = appointments.filter((a) => a.status === "in-progress")
    const completed = appointments.filter((a) => a.status === "completed")
    return { total: appointments.length, pending: pending.length, confirmed: confirmed.length, inProgress: inProgress.length, completed: completed.length }
  }, [appointments])

  const aptByTime = React.useMemo(() => {
    const m = new Map<string, AptRow[]>()
    for (const a of appointments) {
      const t = a.appointmentTime || "09:00 AM"
      if (!m.has(t)) m.set(t, [])
      m.get(t)!.push(a)
    }
    return m
  }, [appointments])

  const timeSlots = ["08:00 AM", "08:30 AM", "09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM", "12:00 PM", "12:30 PM", "01:00 PM", "01:30 PM", "02:00 PM", "02:30 PM", "03:00 PM"]

  return (
    <div className="flex flex-col min-h-screen bg-[#F8FAFC]">
      {/* Header */}
      <div className="flex flex-col gap-6 px-8 py-8 bg-white border-b border-border/40 sticky top-0 z-20">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight leading-none">Schedule Management</h1>
          <p className="text-[14px] font-medium text-gray-400 mt-2">View and manage your appointments</p>
        </div>

        <div className="flex items-center justify-between">
           <div className="flex items-center gap-4">
              <div className="flex items-center gap-1">
                 <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-gray-100" onClick={() => setDateOffset((o) => o - 1)}>
                    <ChevronLeft className="w-4 h-4 text-gray-600" />
                 </Button>
                 <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 rounded-lg">
                    <CalendarIcon className="w-4 h-4 text-green-500" />
                    <span className="text-[14px] font-black text-gray-900 tracking-tight">{selectedDate.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</span>
                 </div>
                 <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-gray-100" onClick={() => setDateOffset((o) => o + 1)}>
                    <ChevronRight className="w-4 h-4 text-gray-600" />
                 </Button>
              </div>
              <Button variant="outline" className="h-9 px-4 rounded-xl text-[12px] font-black text-gray-500 border-gray-100 bg-white" onClick={() => setDateOffset(0)}>Today</Button>
           </div>
        </div>

        <div className="relative max-w-2xl">
           <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
           <Input 
              placeholder="Search Consultations" 
              className="h-12 pl-11 bg-white border-gray-100 rounded-xl font-medium focus-visible:ring-primary/20 shadow-sm"
           />
        </div>
      </div>

      <main className="p-8 max-w-[1400px] mx-auto w-full space-y-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-4 gap-6">
           <ScheduleStatCard label="Total Appointments" value={String(byStatus.total)} />
           <ScheduleStatCard label="Confirmed" value={String(byStatus.confirmed)} />
           <ScheduleStatCard label="Pending" value={String(byStatus.pending)} />
           <ScheduleStatCard label="In Progress" value={String(byStatus.inProgress)} />
        </div>

        {/* Timeline View */}
        <Card className="border border-border/40 shadow-sm rounded-[32px] overflow-hidden bg-white">
           <div className="divide-y divide-gray-50">
              {timeSlots.map((time) => {
                const apts = aptByTime.get(time) || []
                return (
                  <div key={time} className="flex group min-h-[60px]">
                    <div className="w-24 p-6 border-r border-gray-50 flex flex-col items-center shrink-0">
                      <span className="text-[12px] font-black text-gray-400 tracking-tighter">{time}</span>
                    </div>
                    <div className="flex-1 p-4 space-y-4">
                      {apts.length === 0 ? (
                        <Button variant="ghost" onClick={() => setIsModalOpen(true)} className="w-fit h-9 gap-2 text-gray-400 hover:text-primary hover:bg-primary/5 px-4 rounded-lg opacity-0 group-hover:opacity-100 transition-all font-bold text-[13px]">
                          <Plus className="w-4 h-4" /> Add appointment
                        </Button>
                      ) : (
                        apts.map((apt) => {
                          const name = apt.patient ? [apt.patient.firstName, apt.patient.lastName].filter(Boolean).join(" ") : "—"
                          const initials = name ? name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase() : "—"
                          const badgeClass = apt.status === "in-progress" ? "bg-green-100 text-green-700" : apt.status === "completed" ? "bg-blue-100 text-blue-700" : "bg-[#DCFCE7] text-[#166534]"
                          return (
                            <div key={apt._id} className="bg-[#EFF6FF] border border-blue-100 rounded-2xl p-6 flex justify-between items-start transition-all hover:shadow-md hover:border-blue-200">
                              <div className="flex gap-4">
                                <Avatar className="h-12 w-12 rounded-xl ring-4 ring-white shadow-sm">
                                  <AvatarFallback>{initials}</AvatarFallback>
                                </Avatar>
                                <div className="space-y-3">
                                  <div className="space-y-0.5">
                                    <h4 className="text-[15px] font-black text-gray-900 tracking-tight">{name}</h4>
                                    {apt.patient?.phone && (
                                      <div className="flex items-center gap-1.5 text-blue-500">
                                        <Phone className="w-3 h-3" />
                                        <span className="text-[11px] font-bold tracking-tight">{apt.patient.phone}</span>
                                      </div>
                                    )}
                                  </div>
                                  <p className="text-[13px] font-medium text-gray-600">
                                    <span className="font-bold text-gray-400">Reason :</span> {apt.reason || "—"}
                                  </p>
                                </div>
                              </div>
                              <Badge className={`${badgeClass} border-none rounded-lg px-4 py-1.5 text-[10px] font-black uppercase tracking-widest`}>{apt.status || "—"}</Badge>
                            </div>
                          )
                        })
                      )}
                    </div>
                  </div>
                )
              })}
           </div>
        </Card>
      </main>

      {/* New Appointment Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent showCloseButton={false} className="max-w-2xl p-0 overflow-hidden border-none rounded-[40px] shadow-2xl bg-white max-h-[95vh] flex flex-col">
          <DialogHeader className="p-8 pb-4 flex flex-row items-center justify-between shrink-0">
             <div>
                <DialogTitle className="text-xl font-black text-gray-900 tracking-tight leading-none">Schedule New Appointment</DialogTitle>
                <p className="text-[13px] text-gray-400 font-bold mt-2">Schedule a new appointment</p>
             </div>
             <Button 
               variant="ghost" 
               size="icon" 
               className="rounded-full h-10 w-10 text-gray-400"
               onClick={() => setIsModalOpen(false)}
             >
                <X className="w-6 h-6" />
             </Button>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto p-8 pt-4 space-y-8 custom-scrollbar">
             <div className="space-y-2">
                <Label className="text-[11px] font-black text-gray-400 uppercase tracking-widest">Appointment Type *</Label>
                <Select>
                   <SelectTrigger className="h-12 bg-gray-50 border-none rounded-xl font-bold px-4">
                      <SelectValue placeholder="Choose appointment type" />
                   </SelectTrigger>
                   <SelectContent className="rounded-xl border-gray-100 shadow-xl">
                      <SelectItem value="checkup">General Check-up</SelectItem>
                      <SelectItem value="followup">Follow-up</SelectItem>
                      <SelectItem value="consult">Consultation</SelectItem>
                   </SelectContent>
                </Select>
             </div>

             <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                   <Label className="text-[11px] font-black text-gray-400 uppercase tracking-widest">Date *</Label>
                   <div className="relative">
                      <Input type="date" className="h-12 bg-gray-50 border-none rounded-xl font-bold px-4" />
                   </div>
                </div>
                <div className="space-y-2">
                   <Label className="text-[11px] font-black text-gray-400 uppercase tracking-widest">Time *</Label>
                   <Select>
                      <SelectTrigger className="h-12 bg-gray-50 border-none rounded-xl font-bold px-4">
                         <SelectValue placeholder="Select Time" />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl border-gray-100 shadow-xl">
                         <SelectItem value="09:00">09:00 AM</SelectItem>
                         <SelectItem value="09:30">09:30 AM</SelectItem>
                         <SelectItem value="10:00">10:00 AM</SelectItem>
                      </SelectContent>
                   </Select>
                </div>
             </div>

             <div className="space-y-2">
                <Label className="text-[11px] font-black text-gray-400 uppercase tracking-widest">Consultation Type *</Label>
                <Select>
                   <SelectTrigger className="h-12 bg-gray-50 border-none rounded-xl font-bold px-4">
                      <SelectValue placeholder="Choose appointment type" />
                   </SelectTrigger>
                   <SelectContent className="rounded-xl border-gray-100 shadow-xl">
                      <SelectItem value="in-person">In-Person</SelectItem>
                      <SelectItem value="video">Video Call</SelectItem>
                   </SelectContent>
                </Select>
             </div>

             <div className="space-y-2">
                <Label className="text-[11px] font-black text-gray-400 uppercase tracking-widest">Location *</Label>
                <Select>
                   <SelectTrigger className="h-12 bg-gray-50 border-none rounded-xl font-bold px-4">
                      <SelectValue placeholder="Choose appointment type" />
                   </SelectTrigger>
                   <SelectContent className="rounded-xl border-gray-100 shadow-xl">
                      <SelectItem value="clinic">Main Clinic</SelectItem>
                      <SelectItem value="remote">Remote</SelectItem>
                   </SelectContent>
                </Select>
             </div>

             <div className="p-6 bg-gray-50 rounded-2xl flex items-center justify-between">
                <div className="flex items-center gap-4">
                   <Checkbox id="assign-me" className="w-5 h-5 rounded-md border-gray-200" />
                   <div>
                      <Label htmlFor="assign-me" className="text-[14px] font-black text-gray-900 tracking-tight block">Assign to me</Label>
                      <p className="text-[11px] text-gray-400 font-bold uppercase tracking-tight mt-0.5">This patient will be assigned to You{me ? ` | Dr. ${[me.firstName, me.lastName].filter(Boolean).join(" ")}` : ""}</p>
                   </div>
                </div>
             </div>

             <div className="space-y-2">
                <Label className="text-[11px] font-black text-gray-400 uppercase tracking-widest">Select Doctor</Label>
                <Select>
                   <SelectTrigger className="h-12 bg-gray-50 border-none rounded-xl font-bold px-4">
                      <SelectValue placeholder="Choose a doctor" />
                   </SelectTrigger>
                   <SelectContent className="rounded-xl border-gray-100 shadow-xl">
                      {doctors.map((d) => (
                        <SelectItem key={d._id} value={d._id || ""}>Dr. {[d.firstName, d.lastName].filter(Boolean).join(" ")}</SelectItem>
                      ))}
                   </SelectContent>
                </Select>
             </div>

             <div className="space-y-2">
                <Label className="text-[11px] font-black text-gray-400 uppercase tracking-widest">Reason for Visit *</Label>
                <Textarea 
                   placeholder="Brief description of the reason for this appointment" 
                   className="min-h-[120px] bg-gray-50 border-none rounded-2xl p-6 text-[14px] focus-visible:ring-primary/20 shadow-sm leading-relaxed"
                />
             </div>
          </div>

          <DialogFooter className="p-8 bg-gray-50/50 flex sm:justify-between items-center gap-4 shrink-0 border-t border-gray-50">
             <Button variant="outline" onClick={() => setIsModalOpen(false)} className="h-12 px-8 rounded-xl font-black text-[14px] text-gray-400 border-gray-200 hover:bg-gray-100 bg-white min-w-[120px]">
                Cancel
             </Button>
             <Button 
                className="h-12 px-10 bg-[#22C55E] hover:bg-green-600 text-white font-black rounded-xl text-[14px] shadow-lg shadow-green-100 min-w-[200px]"
             >
                Create Appointment
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function ScheduleStatCard({ label, value }: { label: string, value: string }) {
  return (
    <Card className="border border-border/40 shadow-none rounded-[28px] p-6 bg-white flex flex-col gap-3">
       <p className="text-[11px] font-black text-gray-400 uppercase tracking-widest">{label}</p>
       <p className="text-[28px] font-black text-gray-900 tracking-tighter leading-none">{value}</p>
    </Card>
  )
}

function TimeSlot({ time, onAdd }: { time: string, onAdd: () => void }) {
  return (
    <div className="flex group min-h-[60px]">
       <div className="w-24 p-6 border-r border-gray-50 flex flex-col items-center shrink-0">
          <span className="text-[11px] font-black text-gray-400 tracking-tighter uppercase">{time}</span>
       </div>
       <div className="flex-1 p-2 flex items-center">
          <Button 
             variant="ghost" 
             onClick={onAdd}
             className="w-fit h-9 gap-2 text-gray-400 hover:text-primary hover:bg-primary/5 px-4 rounded-lg opacity-0 group-hover:opacity-100 transition-all font-bold text-[13px]"
          >
             <Plus className="w-4 h-4" /> Add appointment
          </Button>
       </div>
    </div>
  )
}

function DialogFooter({ children, className }: { children: React.ReactNode, className?: string }) {
  return (
    <div className={cn("flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2", className)}>
      {children}
    </div>
  )
}
