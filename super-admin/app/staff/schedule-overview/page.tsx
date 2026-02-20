"use client"

import * as React from "react"
import { ArrowLeft, Bell, Search, ChevronLeft, ChevronRight, MoreVertical, Users, Sun, Cloud, Moon } from "lucide-react"
import Link from "next/link"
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { EditScheduleModal } from "@/components/edit-schedule-modal"
import { ViewScheduleModal } from "@/components/view-schedule-modal"
import { api } from "@/lib/api"

interface ScheduleRow {
  _id?: string
  staff?: { _id?: string; firstName?: string; lastName?: string }
  department?: { name?: string }
  date?: string
  startTime?: string
  endTime?: string
  shiftType?: string
}

function getWeekDays(weekStart: Date) {
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart)
    d.setDate(d.getDate() + i)
    return { name: days[d.getDay()], date: d.toISOString().slice(0, 10), dateObj: d }
  })
}

function ShiftBadge({ type, time }: { type: string, time: string }) {
  const styles = {
    Morning: "bg-orange-100 text-orange-600 border-orange-200",
    Afternoon: "bg-blue-100 text-blue-600 border-blue-200",
    Night: "bg-purple-100 text-purple-600 border-purple-200",
    Off: "bg-gray-100 text-gray-500 border-gray-200",
  }[type] || "bg-gray-100"

  return (
    <div className={`p-2 rounded-xl border flex flex-col items-center justify-center min-w-[100px] ${styles}`}>
      <span className="text-[10px] font-black uppercase tracking-wider leading-none mb-1">{type}</span>
      <span className="text-[9px] font-bold opacity-80 leading-none">{time}</span>
    </div>
  )
}

export default function ScheduleOverviewPage() {
  const [isEditModalOpen, setIsEditModalOpen] = React.useState(false)
  const [isViewModalOpen, setIsViewModalOpen] = React.useState(false)
  const [selectedStaff, setSelectedStaff] = React.useState<any>(null)
  const [weekOffset, setWeekOffset] = React.useState(0)
  const [schedules, setSchedules] = React.useState<ScheduleRow[]>([])

  const weekStart = React.useMemo(() => {
    const d = new Date()
    const day = d.getDay()
    const diff = d.getDate() - day + (day === 0 ? -6 : 1)
    const monday = new Date(d.getFullYear(), d.getMonth(), diff + weekOffset * 7)
    return monday
  }, [weekOffset])

  const weekDays = React.useMemo(() => getWeekDays(weekStart), [weekStart])
  const weekEnd = new Date(weekStart)
  weekEnd.setDate(weekEnd.getDate() + 6)

  React.useEffect(() => {
    api
      .get<ScheduleRow[]>(`/schedules?startDate=${weekStart.toISOString().slice(0, 10)}&endDate=${weekEnd.toISOString().slice(0, 10)}`)
      .then((r) => setSchedules(Array.isArray(r.data) ? r.data : []))
      .catch(() => setSchedules([]))
  }, [weekStart, weekEnd])

  const staffSchedules = React.useMemo(() => {
    const byStaff = new Map<string, { staff: ScheduleRow["staff"]; department?: { name?: string }; byDate: Map<string, ScheduleRow> }>()
    for (const s of schedules) {
      const staffId = (typeof s.staff === "object" && s.staff?._id) ? String(s.staff._id) : "unknown"
      if (!byStaff.has(staffId)) {
        byStaff.set(staffId, { staff: s.staff, department: s.department, byDate: new Map() })
      }
      const rec = byStaff.get(staffId)!
      const dateStr = s.date ? new Date(s.date).toISOString().slice(0, 10) : ""
      rec.byDate.set(dateStr, s)
    }
    const shiftMap: Record<string, string> = { morning: "Morning", afternoon: "Afternoon", night: "Night", full: "Full" }
    return Array.from(byStaff.entries()).map(([staffId, rec]) => {
      const name = rec.staff ? `Dr. ${[rec.staff.firstName, rec.staff.lastName].filter(Boolean).join(" ")}` : "—"
      const schedule = weekDays.map((wd) => {
        const s = rec.byDate.get(wd.date)
        if (!s) return { type: "Off", time: "---" }
        const type = shiftMap[s.shiftType || ""] || "—"
        const time = `${s.startTime || ""} - ${s.endTime || ""}`
        return { type, time }
      })
      return {
        staffId,
        name,
        dept: rec.department?.name || "—",
        avatar: "",
        schedule,
        _raw: rec,
      }
    })
  }, [schedules, weekDays])

  const morningCount = staffSchedules.filter((s) => s.schedule.some((sh) => sh.type === "Morning")).length
  const afternoonCount = staffSchedules.filter((s) => s.schedule.some((sh) => sh.type === "Afternoon")).length
  const nightCount = staffSchedules.filter((s) => s.schedule.some((sh) => sh.type === "Night")).length
  const stats = [
    { label: "Staff On Duty", value: String(staffSchedules.length), icon: Users, color: "bg-green-100 text-green-600", iconColor: "text-green-600" },
    { label: "Morning Shift", value: String(morningCount), icon: Sun, color: "bg-orange-100 text-orange-600", iconColor: "text-orange-600" },
    { label: "Afternoon Shift", value: String(afternoonCount), icon: Cloud, color: "bg-blue-100 text-blue-600", iconColor: "text-blue-600" },
    { label: "Night Shift", value: String(nightCount), icon: Moon, color: "bg-purple-100 text-purple-600", iconColor: "text-purple-600" },
  ]

  const handleEditOpen = (staff: any) => {
    setSelectedStaff(staff)
    setIsEditModalOpen(true)
    setIsViewModalOpen(false) // Close view modal if opened
  }

  const handleViewOpen = (staff: any) => {
    setSelectedStaff(staff)
    setIsViewModalOpen(true)
  }

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Header */}
      <div className="flex items-center justify-between px-8 py-6 bg-background/50 backdrop-blur-sm sticky top-0 z-10 border-b border-border/40">
        <div className="flex items-center gap-4">
          <Link href="/staff">
            <Button variant="ghost" size="icon" className="w-10 h-10 rounded-xl hover:bg-primary/5">
              <ArrowLeft className="w-6 h-6" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Schedule Overview</h1>
            <p className="text-sm text-muted-foreground font-medium">View and manage staff schedules</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="w-11 h-11 rounded-2xl bg-white border border-border/50 hover:bg-primary/5 hover:text-primary transition-all shadow-none">
            <Bell className="w-5 h-5" />
          </Button>
        </div>
      </div>

      <div className="p-8 space-y-8">
        {/* Date Selector & Export */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="icon" className="h-10 w-10 text-muted-foreground rounded-xl" onClick={() => setWeekOffset((o) => o - 1)}>
                <ChevronLeft className="w-5 h-5" />
              </Button>
              <div className="text-center px-4">
                <h3 className="font-bold text-foreground">{weekStart.toLocaleDateString()} - {weekEnd.toLocaleDateString()}</h3>
                <p className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">Week View</p>
              </div>
              <Button variant="ghost" size="icon" className="h-10 w-10 text-muted-foreground rounded-xl" onClick={() => setWeekOffset((o) => o + 1)}>
                <ChevronRight className="w-5 h-5" />
              </Button>
            </div>
          </div>
          <Button className="bg-primary hover:bg-primary/90 text-primary-foreground font-black uppercase text-sm tracking-widest px-6 h-11 rounded-xl shadow-none">
            Export Schedule
          </Button>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-3 gap-6">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search staff" className="pl-11 bg-white border-border rounded-xl h-12 shadow-none focus-visible:ring-1 focus-visible:ring-primary/20" />
          </div>
          <Select>
            <SelectTrigger className="bg-white border-border rounded-xl h-12 shadow-none font-bold text-muted-foreground">
              <SelectValue placeholder="All Department" />
            </SelectTrigger>
            <SelectContent className="rounded-xl border-border/40 shadow-xl">
              <SelectItem value="all">All Department</SelectItem>
              <SelectItem value="cardio">Cardiology</SelectItem>
            </SelectContent>
          </Select>
          <Select>
            <SelectTrigger className="bg-white border-border rounded-xl h-12 shadow-none font-bold text-muted-foreground">
              <SelectValue placeholder="All Shift" />
            </SelectTrigger>
            <SelectContent className="rounded-xl border-border/40 shadow-xl">
              <SelectItem value="all">All Shift</SelectItem>
              <SelectItem value="morning">Morning</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-4 gap-6">
          {stats.map((stat, i) => (
            <Card key={i} className="border border-border/40 shadow-none rounded-2xl bg-white overflow-hidden">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-2xl font-black text-foreground">{stat.value}</h3>
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-1">{stat.label}</p>
                  </div>
                  <div className={`w-12 h-12 rounded-2xl ${stat.color} flex items-center justify-center`}>
                    <stat.icon className="w-6 h-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Schedule Table */}
        <Card className="border border-border/40 shadow-none rounded-2xl overflow-hidden bg-white">
          <Table>
            <TableHeader className="bg-muted/10">
              <TableRow className="hover:bg-transparent border-border/40">
                <TableHead className="py-6 px-6 font-black text-[10px] uppercase tracking-wider text-foreground w-[200px]">Staff</TableHead>
                {weekDays.map((day, i) => (
                  <TableHead key={i} className="py-6 px-4 text-center font-black text-[10px] uppercase tracking-wider text-foreground">
                    <div className="flex flex-col items-center">
                      <span>{day.name}</span>
                      <span className="text-muted-foreground font-bold mt-0.5">{day.date}</span>
                    </div>
                  </TableHead>
                ))}
                <TableHead className="py-6 px-6 text-right font-black text-[10px] uppercase tracking-wider text-foreground">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {staffSchedules.length === 0 && (
                <TableRow>
                  <TableCell colSpan={9} className="py-12 text-center text-muted-foreground">No schedules found</TableCell>
                </TableRow>
              )}
              {staffSchedules.map((staff, i) => (
                <TableRow key={i} className="hover:bg-primary/[0.01] border-border/40 transition-colors">
                  <TableCell className="py-6 px-6">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10 border border-border/40">
                        <AvatarImage src={staff.avatar} />
                        <AvatarFallback>JS</AvatarFallback>
                      </Avatar>
                      <div>
                        <h4 className="font-bold text-sm text-foreground whitespace-nowrap">{staff.name}</h4>
                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{staff.dept}</p>
                      </div>
                    </div>
                  </TableCell>
                  {staff.schedule.map((shift, j) => (
                    <TableCell key={j} className="py-6 px-2">
                      <div className="flex justify-center">
                        <ShiftBadge type={shift.type} time={shift.time} />
                      </div>
                    </TableCell>
                  ))}
                  <TableCell className="py-6 px-6 text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl text-muted-foreground hover:bg-muted/50">
                          <MoreVertical className="w-5 h-5" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="rounded-xl border-border/40 shadow-xl p-1 bg-white">
                        <DropdownMenuItem 
                          onClick={() => handleViewOpen(staff)}
                          className="rounded-lg font-bold text-[10px] uppercase tracking-wider py-2"
                        >
                          View Schedule
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => handleEditOpen(staff)}
                          className="rounded-lg font-bold text-[10px] uppercase tracking-wider py-2"
                        >
                          Edit Schedule
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      </div>

      <EditScheduleModal 
        isOpen={isEditModalOpen} 
        onOpenChange={setIsEditModalOpen} 
        staffMember={selectedStaff}
        weekStart={weekStart}
        weekEnd={weekEnd}
        onSaved={() => {
          api.get<ScheduleRow[]>(`/schedules?startDate=${weekStart.toISOString().slice(0, 10)}&endDate=${weekEnd.toISOString().slice(0, 10)}`)
            .then((r) => setSchedules(Array.isArray(r.data) ? r.data : []))
            .catch(() => {})
        }}
      />

      <ViewScheduleModal
        isOpen={isViewModalOpen}
        onOpenChange={setIsViewModalOpen}
        onEdit={() => handleEditOpen(selectedStaff)}
        staffMember={selectedStaff}
      />
    </div>
  )
}
