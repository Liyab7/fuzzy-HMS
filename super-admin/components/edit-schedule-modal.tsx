"use client"

import * as React from "react"
import { X } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { api } from "@/lib/api"

const SHIFT_TIMES: Record<string, { start: string; end: string }> = {
  morning: { start: "08:00", end: "16:00" },
  afternoon: { start: "14:00", end: "22:00" },
  night: { start: "22:00", end: "06:00" },
  off: { start: "—", end: "—" },
}

interface ScheduleRecord {
  _id?: string
  date?: string
  startTime?: string
  endTime?: string
  shiftType?: string
}

interface EditScheduleModalProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  staffMember?: {
    staffId?: string
    name: string
    dept: string
    avatar: string
    email?: string
  }
  weekStart?: Date
  weekEnd?: Date
  onSaved?: () => void
}

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]

export function EditScheduleModal({ isOpen, onOpenChange, staffMember, weekStart, weekEnd, onSaved }: EditScheduleModalProps) {
  const [daySchedules, setDaySchedules] = React.useState<{ date: string; dayName: string; scheduleId?: string; shiftType: string; startTime: string; endTime: string }[]>([])
  const [loading, setLoading] = React.useState(false)
  const [saving, setSaving] = React.useState(false)

  const staffId = staffMember?.staffId
  const start = weekStart ? new Date(weekStart) : null
  const end = weekEnd ? new Date(weekEnd) : null

  React.useEffect(() => {
    if (!isOpen || !staffId || !start || !end) return
    setLoading(true)
    api
      .get<ScheduleRecord[]>(`/schedules?staffId=${staffId}&startDate=${start.toISOString().slice(0, 10)}&endDate=${end.toISOString().slice(0, 10)}`)
      .then((r) => {
        const list = Array.isArray(r.data) ? r.data : []
        const byDate = new Map<string, ScheduleRecord>()
        for (const s of list) {
          const d = s.date ? new Date(s.date).toISOString().slice(0, 10) : ""
          if (d) byDate.set(d, s)
        }
        const rows: { date: string; dayName: string; scheduleId?: string; shiftType: string; startTime: string; endTime: string }[] = []
        for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
          const dateStr = d.toISOString().slice(0, 10)
          const dayName = DAY_NAMES[d.getDay()]
          const existing = byDate.get(dateStr)
          if (existing) {
            const st = existing.shiftType || "morning"
            const times = SHIFT_TIMES[st] || SHIFT_TIMES.morning
            rows.push({
              date: dateStr,
              dayName,
              scheduleId: existing._id,
              shiftType: st,
              startTime: existing.startTime || times.start,
              endTime: existing.endTime || times.end,
            })
          } else {
            rows.push({ date: dateStr, dayName, shiftType: "off", startTime: "—", endTime: "—" })
          }
        }
        setDaySchedules(rows)
      })
      .catch(() => setDaySchedules([]))
      .finally(() => setLoading(false))
  }, [isOpen, staffId, start?.getTime(), end?.getTime()])

  const updateDay = (date: string, field: "shiftType" | "startTime" | "endTime", value: string) => {
    setDaySchedules((prev) =>
      prev.map((row) => {
        if (row.date !== date) return row
        if (field === "shiftType") {
          const times = SHIFT_TIMES[value] || SHIFT_TIMES.morning
          return { ...row, shiftType: value, startTime: times.start, endTime: times.end }
        }
        return { ...row, [field]: value }
      })
    )
  }

  const handleSave = async () => {
    if (!staffId) return
    setSaving(true)
    try {
      for (const row of daySchedules) {
        if (row.shiftType === "off") {
          if (row.scheduleId) {
            await api.delete(`/schedules/${row.scheduleId}`)
          }
        } else {
          const times = SHIFT_TIMES[row.shiftType] || SHIFT_TIMES.morning
          const payload = { staff: staffId, date: row.date, startTime: times.start, endTime: times.end, shiftType: row.shiftType }
          if (row.scheduleId) {
            await api.put(`/schedules/${row.scheduleId}`, { startTime: times.start, endTime: times.end, shiftType: row.shiftType })
          } else {
            await api.post("/schedules", payload)
          }
        }
      }
      onSaved?.()
      onOpenChange(false)
    } catch {
      // show error if needed
    } finally {
      setSaving(false)
    }
  }

  if (!staffMember) return null

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className="max-w-3xl max-h-[90vh] p-0 overflow-hidden border-none shadow-2xl rounded-2xl">
        <DialogHeader className="p-6 pb-2">
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-xl font-black">Edit Schedule</DialogTitle>
              <p className="text-sm text-muted-foreground font-medium mt-1">{staffMember.name} - {staffMember.dept}</p>
            </div>
            <Button variant="ghost" size="icon" onClick={() => onOpenChange(false)} className="rounded-xl hover:bg-muted/50">
              <X className="w-5 h-5" />
            </Button>
          </div>
        </DialogHeader>

        <ScrollArea className="h-full max-h-[calc(90vh-140px)]">
          <div className="p-8 space-y-6">
            <div className="bg-green-50 border border-green-100 rounded-2xl p-4 flex items-center gap-4">
              <Avatar className="h-10 w-10 border-2 border-white shadow-sm">
                <AvatarImage src={staffMember.avatar} />
                <AvatarFallback>JS</AvatarFallback>
              </Avatar>
              <div>
                <h4 className="font-bold text-sm text-foreground">{staffMember.name}</h4>
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{staffMember.email || "—"}</p>
              </div>
            </div>

            {loading ? (
              <p className="text-sm text-muted-foreground">Loading…</p>
            ) : (
              <div className="space-y-3">
                {daySchedules.map((row) => (
                  <div key={row.date} className="border border-border/40 rounded-2xl p-5 flex items-center gap-6 bg-white">
                    <div className="flex-1 min-w-[140px]">
                      <h5 className="font-bold text-sm text-foreground">{row.dayName}</h5>
                      <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-0.5">
                        Current: {row.shiftType === "off" ? "Off" : row.shiftType}
                      </p>
                    </div>
                    <div className="flex-[2] grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black uppercase tracking-wider text-muted-foreground px-1">Shift</label>
                        <Select value={row.shiftType} onValueChange={(v) => updateDay(row.date, "shiftType", v)}>
                          <SelectTrigger className="bg-white border-border rounded-xl h-11 shadow-none font-medium">
                            <SelectValue placeholder="Select shift" />
                          </SelectTrigger>
                          <SelectContent className="rounded-xl">
                            <SelectItem value="morning">Morning</SelectItem>
                            <SelectItem value="afternoon">Afternoon</SelectItem>
                            <SelectItem value="night">Night</SelectItem>
                            <SelectItem value="off">Off</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black uppercase tracking-wider text-muted-foreground px-1">Hours</label>
                        <Input
                          readOnly
                          value={row.shiftType === "off" ? "—" : `${row.startTime} - ${row.endTime}`}
                          className="bg-white border-border rounded-xl h-11 shadow-none font-medium"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </ScrollArea>

        <div className="p-6 border-t border-border/40 bg-muted/5 flex items-center justify-end gap-3 rounded-b-2xl">
          <Button variant="ghost" onClick={() => onOpenChange(false)} className="rounded-xl px-8 font-bold text-sm uppercase tracking-widest hover:bg-muted/50">
            Cancel
          </Button>
          <Button
            disabled={saving || loading}
            onClick={handleSave}
            className="bg-green-600 hover:bg-green-700 text-white rounded-xl px-8 font-black text-sm uppercase tracking-widest h-12 shadow-none transition-all disabled:opacity-50"
          >
            {saving ? "Saving…" : "Save Changes"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
