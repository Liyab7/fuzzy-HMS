"use client"

import * as React from "react"
import { ArrowLeft, Bell, Search, ChevronDown, Download, Users } from "lucide-react"
import Link from "next/link"
import { api } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

interface StaffRow {
  _id?: string
  firstName?: string
  lastName?: string
  department?: { name?: string }
  role?: string
}

const SHIFT_TIMES: Record<string, { start: string; end: string }> = {
  morning: { start: "08:00", end: "16:00" },
  afternoon: { start: "14:00", end: "22:00" },
  night: { start: "22:00", end: "06:00" },
}
const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]

export default function BulkScheduleUpdatePage() {
  const [staffMembers, setStaffMembers] = React.useState<StaffRow[]>([])
  const [selectedStaff, setSelectedStaff] = React.useState<string[]>([])
  const [startDate, setStartDate] = React.useState("")
  const [endDate, setEndDate] = React.useState("")
  const [shiftType, setShiftType] = React.useState("")
  const [workingDays, setWorkingDays] = React.useState<string[]>([])
  const [submitting, setSubmitting] = React.useState(false)

  const toggleWorkingDay = (day: string) => {
    setWorkingDays((prev) => (prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]))
  }

  React.useEffect(() => {
    Promise.all([
      api.get<StaffRow[]>("/users/role/DOCTOR"),
      api.get<StaffRow[]>("/users/role/NURSE"),
      api.get<StaffRow[]>("/users/role/LAB_TECHNICIAN"),
      api.get<StaffRow[]>("/users/role/PHARMACIST"),
    ]).then((responses) => {
      const all: StaffRow[] = []
      responses.forEach((r) => { if (Array.isArray(r.data)) all.push(...r.data) })
      setStaffMembers(all)
    }).catch(() => setStaffMembers([]))
  }, [])

  const toggleStaff = (id: string) => {
    setSelectedStaff((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]))
  }

  const selectAll = () => {
    if (selectedStaff.length === staffMembers.length) {
      setSelectedStaff([])
    } else {
      setSelectedStaff(staffMembers.map((s) => s._id || "").filter(Boolean))
    }
  }

  const handleUpdateSchedules = async () => {
    if (!startDate || !endDate || !shiftType || selectedStaff.length === 0) return
    const times = SHIFT_TIMES[shiftType]
    if (!times) return
    const daysToUse = workingDays.length > 0 ? workingDays : DAY_NAMES
    const dayNums = new Set(daysToUse.map((d) => DAY_NAMES.indexOf(d)))
    const start = new Date(startDate)
    const end = new Date(endDate)
    const toCreate: { staff: string; date: string; startTime: string; endTime: string; shiftType: string }[] = []
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      if (!dayNums.has(d.getDay())) continue
      const dateStr = d.toISOString().slice(0, 10)
      for (const staffId of selectedStaff) {
        toCreate.push({ staff: staffId, date: dateStr, startTime: times.start, endTime: times.end, shiftType })
      }
    }
    setSubmitting(true)
    for (const s of toCreate) {
      try { await api.post("/schedules", s) } catch { /* skip */ }
    }
    setSubmitting(false)
    if (toCreate.length > 0) { setStartDate(""); setEndDate(""); setShiftType(""); setWorkingDays([]) }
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
            <h1 className="text-2xl font-bold text-foreground">Bulk Schedule Update</h1>
            <p className="text-sm text-muted-foreground font-medium">Update schedule for multiple staff members at once</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="w-11 h-11 rounded-2xl bg-white border border-border/50 hover:bg-primary/5 hover:text-primary transition-all">
            <Bell className="w-5 h-5" />
          </Button>
        </div>
      </div>

      <div className="p-8 grid grid-cols-3 gap-8">
        {/* Left Column - Staff Selection */}
        <div className="col-span-2 space-y-6">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-lg font-bold">Select Staff Members</h2>
              <span className="text-sm font-medium text-muted-foreground">{selectedStaff.length} of {staffMembers.length} selected</span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-wider text-muted-foreground px-1">Staff Type</label>
                <Select>
                  <SelectTrigger className="bg-white border-border rounded-xl h-11 shadow-none font-medium">
                    <SelectValue placeholder="All Staff Types" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    <SelectItem value="all">All Staff Types</SelectItem>
                    <SelectItem value="docs">Doctors</SelectItem>
                    <SelectItem value="nurses">Nurses</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-wider text-muted-foreground px-1">Department</label>
                <Select>
                  <SelectTrigger className="bg-white border-border rounded-xl h-11 shadow-none font-medium">
                    <SelectValue placeholder="All Departments" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    <SelectItem value="all">All Departments</SelectItem>
                    <SelectItem value="cardio">Cardiology</SelectItem>
                    <SelectItem value="peds">Pediatrics</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <Card className="border border-border/40 shadow-none rounded-2xl overflow-hidden bg-white/50">
            <CardHeader className="px-6 py-4 border-b border-border/40 bg-white/50">
              <div className="flex items-center justify-between">
                <button 
                  onClick={selectAll}
                  className="text-sm font-bold text-green-600 hover:text-green-700 transition-colors uppercase tracking-widest"
                >
                  {selectedStaff.length === staffMembers.length ? "Deselect All" : "Select All"}
                </button>
                <button className="text-sm font-bold text-red-500 hover:text-red-600 transition-colors uppercase tracking-widest">
                  Clear Schedule
                </button>
              </div>
            </CardHeader>
            <CardContent className="p-4 space-y-3">
              {staffMembers.length === 0 && <div className="py-8 text-center text-muted-foreground">No staff members</div>}
              {staffMembers.map((staff) => {
                const id = staff._id || ""
                const name = [staff.firstName, staff.lastName].filter(Boolean).join(" ") || "—"
                const initials = name ? name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase() : "—"
                const dept = staff.department?.name || staff.role || "—"
                return (
                <div 
                  key={id}
                  onClick={() => toggleStaff(id)}
                  className={`flex items-center justify-between p-4 rounded-xl border transition-all cursor-pointer group ${
                    selectedStaff.includes(id) 
                      ? "border-green-500 bg-green-50/30" 
                      : "border-border/40 bg-white hover:border-primary/20"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className="relative">
                      <Avatar className="h-10 w-10 border-2 border-white shadow-sm">
                        <AvatarFallback>{initials}</AvatarFallback>
                      </Avatar>
                      <div className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white ${selectedStaff.includes(id) ? "bg-green-500" : "bg-transparent border-border/40"}`} />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-foreground">{name}</h4>
                      <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{dept}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-0.5">Role</p>
                    <p className="text-sm font-black text-foreground">{staff.role || "—"}</p>
                  </div>
                </div>
              )})}
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Schedule Details */}
        <div className="space-y-6">
          <Card className="border border-border/40 shadow-none rounded-2xl overflow-hidden bg-white sticky top-28">
            <CardHeader className="px-6 py-6 border-b border-border/40">
              <CardTitle className="text-lg font-black">Schedule Details</CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-wider text-muted-foreground px-1">Start Date</label>
                  <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="bg-white border-border rounded-xl h-11 shadow-none font-medium" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-wider text-muted-foreground px-1">End Date</label>
                  <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="bg-white border-border rounded-xl h-11 shadow-none font-medium" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-wider text-muted-foreground px-1">Shift Type</label>
                  <Select value={shiftType} onValueChange={setShiftType}>
                    <SelectTrigger className="bg-white border-border rounded-xl h-11 shadow-none font-medium">
                      <SelectValue placeholder="Select shift" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl">
                      <SelectItem value="morning">Morning (08:00 - 16:00)</SelectItem>
                      <SelectItem value="afternoon">Afternoon (14:00 - 22:00)</SelectItem>
                      <SelectItem value="night">Night (22:00 - 06:00)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-4">
                <label className="text-[10px] font-black uppercase tracking-wider text-muted-foreground px-1">Working Days (empty = all)</label>
                <div className="grid grid-cols-2 gap-2">
                  {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((day) => (
                    <button
                      key={day}
                      type="button"
                      onClick={() => toggleWorkingDay(day)}
                      className={`px-4 py-2 rounded-xl border text-[10px] font-bold uppercase tracking-wider transition-all text-center ${workingDays.includes(day) ? "border-green-500 bg-green-50 text-green-700" : "border-border/60 bg-white hover:bg-primary/5 hover:border-primary/20"}`}
                    >
                      {day}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <label className="text-[10px] font-black uppercase tracking-wider text-muted-foreground px-1">Quick Action</label>
                <Button variant="outline" className="w-full h-12 rounded-xl border-border bg-muted/20 border-dashed hover:bg-primary/5 hover:border-primary/30 font-bold transition-all gap-2 text-muted-foreground uppercase text-[10px] tracking-widest">
                  <Download className="w-4 h-4" />
                  Export
                </Button>
              </div>

              <Button
                disabled={submitting || selectedStaff.length === 0 || !startDate || !endDate || !shiftType}
                onClick={handleUpdateSchedules}
                className="w-full h-12 bg-green-600 hover:bg-green-700 text-white rounded-xl font-black uppercase text-sm tracking-widest shadow-none transition-all mt-4 disabled:opacity-50"
              >
                {submitting ? "..." : `Update ${selectedStaff.length} Schedules`}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
