"use client"

import * as React from "react"
import { X } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

interface ViewScheduleModalProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  onEdit: () => void
  staffMember?: {
    name: string
    dept: string
    avatar: string
    position?: string
    email?: string
    phone?: string
  }
}

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]

function ScheduleRow({ day, shift, hours, status = "Scheduled" }: { day: string, shift: string, hours: string, status?: string }) {
  return (
    <div className="border border-border/40 rounded-xl p-4 flex items-center justify-between bg-white text-sm">
      <div className="font-bold text-foreground w-28">{day}</div>
      <div className="flex-1">
        <div className="font-bold text-foreground">{shift}</div>
        <div className="text-[10px] font-medium text-muted-foreground">{hours}</div>
      </div>
      <div className="text-green-600 font-bold text-sm">{status}</div>
    </div>
  )
}

export function ViewScheduleModal({ isOpen, onOpenChange, onEdit, staffMember }: ViewScheduleModalProps) {
  if (!staffMember) return null

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className="max-w-3xl max-h-[90vh] p-0 overflow-hidden border-none shadow-2xl rounded-2xl">
        <DialogHeader className="p-6 pb-2">
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-xl font-black">Schedule Details</DialogTitle>
              <p className="text-sm text-muted-foreground font-medium mt-1">{staffMember.name} - {staffMember.dept}</p>
            </div>
            <Button variant="ghost" size="icon" onClick={() => onOpenChange(false)} className="rounded-xl hover:bg-muted/50">
              <X className="w-5 h-5" />
            </Button>
          </div>
        </DialogHeader>

        <ScrollArea className="h-full max-h-[calc(90vh-140px)]">
          <div className="p-8 space-y-8">
            {/* Detailed Staff Info Card */}
            <div className="bg-green-50 border border-green-100 rounded-2xl p-6">
              <div className="flex items-start gap-4">
                <Avatar className="h-12 w-12 border-2 border-white shadow-sm">
                  <AvatarImage src={staffMember.avatar} />
                  <AvatarFallback>JS</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <h4 className="font-black text-base text-foreground mb-4">{staffMember.name}</h4>
                  <div className="grid grid-cols-2 gap-y-4 gap-x-8">
                    <div>
                      <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest leading-none mb-1.5">Position</p>
                      <p className="text-sm font-bold text-foreground">{staffMember.position || "Doctor"}</p>
                    </div>
                    <div>
                      <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest leading-none mb-1.5">Department</p>
                      <p className="text-sm font-bold text-foreground">{staffMember.dept}</p>
                    </div>
                    <div>
                      <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest leading-none mb-1.5">Email</p>
                      <p className="text-sm font-bold text-foreground">{staffMember.email || "john.smith@premiercare"}</p>
                    </div>
                    <div>
                      <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest leading-none mb-1.5">Phone</p>
                      <p className="text-sm font-bold text-foreground">{staffMember.phone || "+233 05 234 2345"}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Current Week Section */}
            <div className="space-y-4">
              <h3 className="text-sm font-black uppercase tracking-wider text-muted-foreground px-1">Current Week Schedule</h3>
              <div className="space-y-2">
                {days.map((day) => (
                  <ScheduleRow key={day} day={day} shift="Morning" hours="6AM-3PM" />
                ))}
              </div>
            </div>

            {/* Past Week Section */}
            <div className="space-y-4">
              <h3 className="text-sm font-black uppercase tracking-wider text-muted-foreground px-1">Past Week</h3>
              <div className="space-y-2">
                {days.map((day) => (
                  <ScheduleRow key={day} day={day} shift="Morning" hours="6AM-3PM" />
                ))}
              </div>
            </div>
          </div>
        </ScrollArea>

        <div className="p-6 border-t border-border/40 bg-muted/5 flex items-center justify-end gap-3 rounded-b-2xl">
          <Button variant="ghost" onClick={() => onOpenChange(false)} className="rounded-xl px-8 font-bold text-sm uppercase tracking-widest hover:bg-muted/50">
            Cancel
          </Button>
          <Button onClick={onEdit} className="bg-green-600 hover:bg-green-700 text-white rounded-xl px-8 font-black text-sm uppercase tracking-widest h-12 shadow-none transition-all">
            Edit Schedule
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
