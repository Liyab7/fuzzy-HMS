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

interface EditScheduleModalProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  staffMember?: {
    name: string
    dept: string
    avatar: string
    email?: string
  }
}

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]

export function EditScheduleModal({ isOpen, onOpenChange, staffMember }: EditScheduleModalProps) {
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
            {/* Staff Header Badge */}
            <div className="bg-green-50 border border-green-100 rounded-2xl p-4 flex items-center gap-4">
              <Avatar className="h-10 w-10 border-2 border-white shadow-sm">
                <AvatarImage src={staffMember.avatar} />
                <AvatarFallback>JS</AvatarFallback>
              </Avatar>
              <div>
                <h4 className="font-bold text-sm text-foreground">{staffMember.name}</h4>
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{staffMember.email || "john.smith@premiercare.com"}</p>
              </div>
            </div>

            {/* Daily Schedule Rows */}
            <div className="space-y-3">
              {days.map((day) => (
                <div key={day} className="border border-border/40 rounded-2xl p-5 flex items-center gap-6 bg-white">
                  <div className="flex-1 min-w-[140px]">
                    <h5 className="font-bold text-sm text-foreground">{day}</h5>
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-0.5">Current: Morning</p>
                  </div>
                  
                  <div className="flex-[2] grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase tracking-wider text-muted-foreground px-1">Shift</label>
                      <Select defaultValue="morning">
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
                      <Input placeholder="6AM-2PM" defaultValue="6AM-2PM" className="bg-white border-border rounded-xl h-11 shadow-none font-medium" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </ScrollArea>

        <div className="p-6 border-t border-border/40 bg-muted/5 flex items-center justify-end gap-3 rounded-b-2xl">
          <Button variant="ghost" onClick={() => onOpenChange(false)} className="rounded-xl px-8 font-bold text-sm uppercase tracking-widest hover:bg-muted/50">
            Cancel
          </Button>
          <Button className="bg-green-600 hover:bg-green-700 text-white rounded-xl px-8 font-black text-sm uppercase tracking-widest h-12 shadow-none transition-all">
            Save Changes
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
