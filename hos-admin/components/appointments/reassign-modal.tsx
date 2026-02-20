"use client"

import * as React from "react"
import { X } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { api } from "@/lib/api"

interface DoctorRow {
  _id?: string
  firstName?: string
  lastName?: string
  department?: { name?: string }
}

interface ReassignModalProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  appointment?: { _id?: string; patient?: { firstName?: string; lastName?: string }; doctor?: { firstName?: string; lastName?: string }; department?: { name?: string }; appointmentTime?: string }
  onReassigned?: () => void
}

export function ReassignModal({ isOpen, onOpenChange, appointment, onReassigned }: ReassignModalProps) {
  const [doctors, setDoctors] = React.useState<DoctorRow[]>([])
  const [selectedDoctorId, setSelectedDoctorId] = React.useState<string>("")
  const [newDate, setNewDate] = React.useState("")
  const [newTime, setNewTime] = React.useState("")
  const [reason, setReason] = React.useState("")
  const [submitting, setSubmitting] = React.useState(false)

  React.useEffect(() => {
    if (!isOpen) return
    setSelectedDoctorId("")
    setNewDate("")
    setNewTime("")
    setReason("")
    api.get<DoctorRow[]>("/users/role/DOCTOR").then((r) => setDoctors(Array.isArray(r.data) ? r.data : [])).catch(() => setDoctors([]))
  }, [isOpen])

  const patientName = appointment?.patient ? [appointment.patient.firstName, appointment.patient.lastName].filter(Boolean).join(" ") : "—"
  const currentDoctorName = appointment?.doctor ? `Dr. ${[appointment.doctor.firstName, appointment.doctor.lastName].filter(Boolean).join(" ")}` : "—"
  const deptName = appointment?.department?.name || "—"

  const handleConfirm = () => {
    if (!appointment?._id || !selectedDoctorId) return
    setSubmitting(true)
    api.post(`/appointments/${appointment._id}/reassign`, { doctorId: selectedDoctorId })
      .then(() => { onReassigned?.(); onOpenChange(false) })
      .catch(() => {})
      .finally(() => setSubmitting(false))
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className="max-w-2xl p-0 overflow-hidden border-none shadow-2xl rounded-2xl">
        <DialogHeader className="p-6 pb-2 border-b border-border/40">
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-xl font-black">Reassign Appointment</DialogTitle>
              <p className="text-sm text-muted-foreground font-medium mt-1">Patient {patientName}</p>
            </div>
            <Button variant="ghost" size="icon" onClick={() => onOpenChange(false)} className="rounded-xl hover:bg-muted/50">
              <X className="w-5 h-5" />
            </Button>
          </div>
        </DialogHeader>

        <ScrollArea className="max-h-[70vh]">
          <div className="p-6 space-y-4">
            {/* Current Assignment */}
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-wider text-muted-foreground px-1">Current Assignment</Label>
              <div className="bg-muted/30 border border-border/40 rounded-xl p-3">
                <p className="font-bold text-sm text-foreground">{currentDoctorName}</p>
                <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest mt-0.5">
                  {deptName} • {appointment?.appointmentTime || "—"}
                </p>
              </div>
            </div>

            {/* Reassign To */}
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-wider text-muted-foreground px-1">Reassign To *</Label>
              <div className="space-y-2">
                {doctors.length === 0 && <p className="text-sm text-muted-foreground py-2">No doctors found</p>}
                {doctors.map((doc) => {
                  const id = doc._id || ""
                  const name = [doc.firstName, doc.lastName].filter(Boolean).join(" ") || "—"
                  const dept = doc.department?.name || "—"
                  const isSelected = selectedDoctorId === id
                  return (
                  <div 
                    key={id} 
                    onClick={() => setSelectedDoctorId(id)}
                    className={`flex items-center justify-between p-3 border rounded-xl transition-all cursor-pointer bg-white group hover:bg-muted/5 ${isSelected ? "border-primary border-2" : "border-border/40 hover:border-primary/20"}`}
                  >
                    <div>
                      <h4 className="font-bold text-sm text-foreground">{name ? `Dr. ${name}` : "—"}</h4>
                      <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest mt-0.5">{dept}</p>
                    </div>
                    <Badge className="bg-green-100 text-green-600 border-none shadow-none font-black text-[8px] uppercase tracking-wider px-1.5 py-0 rounded-md">
                      {isSelected ? "Selected" : "Available"}
                    </Badge>
                  </div>
                )})}
              </div>
            </div>

            {/* New Time Slot (optional - backend updateAppointment supports it) */}
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-wider text-muted-foreground px-1">New Time Slot (Optional)</Label>
              <div className="grid grid-cols-2 gap-4">
                <Input type="date" value={newDate} onChange={(e) => setNewDate(e.target.value)} className="bg-white border-border/60 rounded-xl h-11 shadow-none focus-visible:ring-1 focus-visible:ring-primary/20 text-sm font-bold" />
                <Input type="time" value={newTime} onChange={(e) => setNewTime(e.target.value)} className="bg-white border-border/60 rounded-xl h-11 shadow-none focus-visible:ring-1 focus-visible:ring-primary/20 text-sm font-bold" />
              </div>
            </div>

            {/* Reason */}
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-wider text-muted-foreground px-1">Reason for Reassignment</Label>
              <Textarea 
                placeholder="Enter reason for reassignment" 
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="bg-white border-border/60 rounded-xl min-h-[80px] shadow-none focus-visible:ring-1 focus-visible:ring-primary/20 text-sm font-medium" 
              />
            </div>
          </div>
        </ScrollArea>

        <div className="p-4 border-t border-border/40 bg-muted/5 flex items-center justify-end gap-3 rounded-b-2xl">
          <Button 
            variant="outline" 
            onClick={() => onOpenChange(false)} 
            className="rounded-xl px-8 h-12 font-bold text-sm uppercase tracking-widest bg-white border-border hover:bg-muted/50"
          >
            Cancel
          </Button>
          <Button 
            disabled={!selectedDoctorId || submitting}
            className="bg-green-600 hover:bg-green-700 text-white rounded-xl px-8 h-12 font-black text-sm uppercase tracking-widest shadow-none transition-all"
            onClick={handleConfirm}
          >
            {submitting ? "..." : "Confirm Reassignment"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
