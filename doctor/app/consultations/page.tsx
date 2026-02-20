"use client"

import * as React from "react"
import { 
  Search, Plus, Calendar, Clock, 
  Video, Filter,
  CheckCircle2, Timer, PieChart
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"
import Link from "next/link"
import { api } from "@/lib/api"

interface AptItem {
  _id?: string
  patient?: { firstName?: string; lastName?: string }
  appointmentDate?: string
  appointmentTime?: string
  type?: string
  reason?: string
  status?: string
  duration?: number
}

function formatAptTime(d?: string, t?: string) {
  if (!d) return "—"
  const dt = new Date(d)
  const today = new Date()
  const isToday = dt.toDateString() === today.toDateString()
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)
  const isYesterday = dt.toDateString() === yesterday.toDateString()
  const dateStr = isToday ? "Today" : isYesterday ? "Yesterday" : dt.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
  return t ? `${dateStr}, ${t}` : dateStr
}

export default function ConsultationsPage() {
  const [stats, setStats] = React.useState({ myAppointmentsToday: 0, myAppointmentsUpcoming: 0 })
  const [appointments, setAppointments] = React.useState<AptItem[]>([])
  const [search, setSearch] = React.useState("")

  React.useEffect(() => {
    api.get<{ myAppointmentsToday?: number; myAppointmentsUpcoming?: number }>("/dashboard/stats")
      .then((r) => setStats({ myAppointmentsToday: r.data?.myAppointmentsToday ?? 0, myAppointmentsUpcoming: r.data?.myAppointmentsUpcoming ?? 0 }))
      .catch(() => {})
    api.get<{ appointments?: AptItem[] }>("/appointments?limit=100")
      .then((r) => setAppointments(Array.isArray(r.data?.appointments) ? r.data.appointments : []))
      .catch(() => setAppointments([]))
  }, [])

  const today = new Date().toISOString().slice(0, 10)
  const upcoming = appointments.filter(
    (a) => (a.status === "pending" || a.status === "confirmed" || a.status === "in-progress") && (a.appointmentDate || "") >= today
  )
  const completed = appointments.filter((a) => a.status === "completed" || ((a.appointmentDate || "") < today && a.status !== "cancelled"))
  const searchLower = search.toLowerCase().trim()
  const filterApts = (list: AptItem[]) =>
    searchLower
      ? list.filter(
          (a) =>
            [a.patient?.firstName, a.patient?.lastName].filter(Boolean).join(" ").toLowerCase().includes(searchLower) ||
            (a.reason || "").toLowerCase().includes(searchLower)
        )
      : list
  const upcomingFiltered = filterApts(upcoming)
  const completedFiltered = filterApts(completed)

  return (
    <div className="flex flex-col min-h-screen bg-[#F8FAFC]">
      {/* Top Header */}
      <div className="flex items-center justify-between px-8 py-6 bg-white border-b border-border/40 sticky top-0 z-20">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">Consultations</h1>
          <p className="text-[14px] font-medium text-gray-400">Manage your patient consultations and appointments</p>
        </div>
        <Button className="bg-[#3B82F6] hover:bg-blue-600 text-white font-bold h-11 px-6 rounded-xl border-none shadow-lg shadow-blue-100 gap-2">
          <Plus className="w-5 h-5" /> New Consultation
        </Button>
      </div>

      <main className="p-8 max-w-[1400px] mx-auto w-full space-y-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard 
            label="Scheduled Today" 
            value={String(stats.myAppointmentsToday)} 
            subValue="Today" 
            icon={<Calendar className="w-5 h-5" />} 
            color="bg-blue-50 text-blue-600"
          />
          <StatCard 
            label="Upcoming" 
            value={String(stats.myAppointmentsUpcoming)} 
            subValue="Total" 
            icon={<CheckCircle2 className="w-5 h-5" />} 
            color="bg-green-50 text-green-600"
          />
          <StatCard 
            label="Completed" 
            value={String(completed.length)} 
            subValue="Total" 
            icon={<Timer className="w-5 h-5" />} 
            color="bg-orange-50 text-orange-600"
          />
          <StatCard 
            label="Total" 
            value={String(appointments.length)} 
            subValue="All" 
            icon={<PieChart className="w-5 h-5" />} 
            color="bg-purple-50 text-purple-600"
          />
        </div>

        {/* Filters & List */}
        <Tabs defaultValue="upcoming" className="space-y-6">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <TabsList className="bg-gray-100/50 p-1 rounded-xl h-12">
              <TabsTrigger 
                value="upcoming" 
                className="rounded-lg px-6 font-bold text-[13px] data-[state=active]:bg-green-500 data-[state=active]:text-white"
              >
                Upcoming ({upcomingFiltered.length})
              </TabsTrigger>
              <TabsTrigger 
                value="completed" 
                className="rounded-lg px-6 font-bold text-[13px] data-[state=active]:bg-green-500 data-[state=active]:text-white"
              >
                Completed
              </TabsTrigger>
            </TabsList>

            <div className="flex items-center gap-3 flex-1 min-w-[300px] max-w-md">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input 
                  placeholder="Search Consultations" 
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-11 h-12 bg-white border-gray-100 rounded-xl font-medium focus-visible:ring-primary/20 shadow-sm"
                />
              </div>
              <Button variant="outline" size="icon" className="h-12 w-12 rounded-xl border-gray-100 bg-white">
                <Filter className="w-5 h-5 text-gray-400" />
              </Button>
            </div>
          </div>

          <TabsContent value="upcoming" className="space-y-4 m-0">
            {upcomingFiltered.length === 0 && <p className="text-[14px] text-gray-500 py-8">No upcoming consultations</p>}
            {upcomingFiltered.map((apt) => {
              const name = apt.patient ? [apt.patient.firstName, apt.patient.lastName].filter(Boolean).join(" ") : "Patient"
              return (
                <ConsultationItem
                  key={apt._id}
                  name={name}
                  type={apt.type === "video-call" ? "Virtual" : "In-Person"}
                  id={String(apt._id || "").slice(-8)}
                  age=""
                  condition={apt.reason || "—"}
                  time={formatAptTime(apt.appointmentDate, apt.appointmentTime)}
                  status="scheduled"
                  appointmentId={apt._id}
                />
              )
            })}
          </TabsContent>

          <TabsContent value="completed" className="space-y-4 m-0">
            {completedFiltered.length === 0 && <p className="text-[14px] text-gray-500 py-8">No completed consultations</p>}
            {completedFiltered.map((apt) => {
              const name = apt.patient ? [apt.patient.firstName, apt.patient.lastName].filter(Boolean).join(" ") : "Patient"
              return (
                <ConsultationItem
                  key={apt._id}
                  name={name}
                  type={apt.type === "video-call" ? "Virtual" : "In-Person"}
                  id={String(apt._id || "").slice(-8)}
                  age=""
                  condition={apt.reason || "—"}
                  time={formatAptTime(apt.appointmentDate, apt.appointmentTime)}
                  duration={apt.duration ? `${apt.duration} min` : undefined}
                  status="completed"
                  appointmentId={apt._id}
                />
              )
            })}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}

function StatCard({ label, value, subValue, icon, color }: { label: string, value: string, subValue: string, icon: React.ReactNode, color: string }) {
  return (
    <Card className="border-none shadow-sm rounded-3xl overflow-hidden bg-white group hover:shadow-md transition-all">
      <CardContent className="p-6">
        <div className="flex items-center gap-4">
          <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110", color)}>
            {icon}
          </div>
          <div>
            <p className="text-[12px] font-black text-gray-400 uppercase tracking-widest">{label}</p>
            <div className="flex items-baseline gap-2">
              <span className="text-[24px] font-black text-gray-900 tracking-tight">{value}</span>
              <span className="text-[11px] font-bold text-gray-400">{subValue}</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function ConsultationItem({ name, type, id, age, condition, time, duration, status, appointmentId }: { 
  name: string, type: "In-Person" | "Virtual", id: string, age: string, condition: string, time: string, duration?: string, status: "scheduled" | "completed", appointmentId?: string
}) {
  const href = appointmentId
    ? (status === "completed" ? `/appointments/${appointmentId}/consultation/summary` : `/appointments/${appointmentId}/consultation`)
    : "#"
  return (
    <div className="p-6 bg-white border border-border/40 rounded-3xl flex items-center justify-between hover:border-primary/20 transition-all shadow-sm group">
      <div className="flex items-center gap-5">
        <Avatar className="h-14 w-14 ring-4 ring-gray-50 group-hover:ring-primary/5 transition-all">
          <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`} />
          <AvatarFallback>{name[0]}</AvatarFallback>
        </Avatar>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h3 className="text-[16px] font-black text-gray-900 tracking-tight">{name}</h3>
            <Badge variant="outline" className={cn(
              "text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md",
              type === "In-Person" ? "bg-blue-50 text-blue-600 border-blue-100" : "bg-purple-50 text-purple-600 border-purple-100"
            )}>
              {type}
            </Badge>
            {status === "completed" && (
              <Badge className="bg-green-50 text-green-600 border-none px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-widest">
                Completed
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-3 text-[12px] font-bold text-gray-400">
            <span className="tracking-tight">{id}</span>
            <span className="w-1 h-1 rounded-full bg-gray-200" />
            <span>{age}</span>
            <span className="w-1 h-1 rounded-full bg-gray-200" />
            <span className="text-gray-900">{condition}</span>
          </div>
          <p className="text-[12px] font-bold text-gray-400">
            {time} {duration && <span className="text-primary ml-2">{duration}</span>}
          </p>
        </div>
      </div>
      
      <Link href={href}>
        <Button 
          variant="outline" 
          className={cn(
            "rounded-xl font-bold text-[12px] h-10 px-6 border-gray-100 hover:bg-primary hover:text-white hover:border-primary transition-all",
            status === "completed" ? "text-green-600 hover:bg-green-600" : "text-primary"
          )}
        >
          {status === "completed" ? "View Summary" : "View Details"}
        </Button>
      </Link>
    </div>
  )
}
