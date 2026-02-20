"use client"

import * as React from "react"
import { X } from "lucide-react"
import { api } from "@/lib/api"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface EditDepartmentModalProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  department?: any
}

interface DoctorRow { _id?: string; firstName?: string; lastName?: string }

export function EditDepartmentModal({ isOpen, onOpenChange, department }: EditDepartmentModalProps) {
  const [doctors, setDoctors] = React.useState<DoctorRow[]>([])
  React.useEffect(() => {
    if (isOpen) {
      api.get<DoctorRow[]>("/users/role/DOCTOR")
        .then((r) => setDoctors(Array.isArray(r.data) ? r.data : []))
        .catch(() => setDoctors([]))
    }
  }, [isOpen])

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className="max-w-2xl p-0 overflow-hidden border-none shadow-2xl rounded-2xl">
        <DialogHeader className="p-6 pb-2 border-b border-border/40">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-xl font-black">Edit Department</DialogTitle>
            <Button variant="ghost" size="icon" onClick={() => onOpenChange(false)} className="rounded-xl hover:bg-muted/50">
              <X className="w-5 h-5" />
            </Button>
          </div>
        </DialogHeader>

        <div className="p-8 space-y-6">
          <div className="space-y-2">
            <Label className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Department Name *</Label>
            <Input defaultValue={department?.name} placeholder="Enter quantity" className="bg-white border-border/60 rounded-xl h-12 shadow-none focus-visible:ring-1 focus-visible:ring-primary/20" />
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Department Head *</Label>
            <Select defaultValue="kwame">
              <SelectTrigger className="bg-white border-border/60 rounded-xl h-12 shadow-none">
                <SelectValue placeholder="Select Department Head" />
              </SelectTrigger>
              <SelectContent className="rounded-xl border-border/40 shadow-xl">
                {doctors.map((d) => (
                  <SelectItem key={d._id} value={d._id || ""} className="rounded-lg font-bold text-sm uppercase">
                    Dr. {[d.firstName, d.lastName].filter(Boolean).join(" ")}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Contact Phone</Label>
              <Input placeholder="Enter quantity" className="bg-white border-border/60 rounded-xl h-12 shadow-none focus-visible:ring-1 focus-visible:ring-primary/20" />
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Status</Label>
              <Select defaultValue="active">
                <SelectTrigger className="bg-white border-border/60 rounded-xl h-12 shadow-none">
                  <SelectValue placeholder="Active" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-border/40 shadow-xl">
                  <SelectItem value="active" className="rounded-lg font-bold text-sm uppercase">Active</SelectItem>
                  <SelectItem value="inactive" className="rounded-lg font-bold text-sm uppercase">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-border/40 bg-muted/5 flex items-center justify-end gap-3">
          <Button 
            className="flex-1 bg-green-600 hover:bg-green-700 text-white rounded-xl h-12 font-black text-sm uppercase tracking-widest shadow-none transition-all"
            onClick={() => onOpenChange(false)}
          >
            Update Department
          </Button>
          <Button 
            variant="ghost" 
            onClick={() => onOpenChange(false)} 
            className="rounded-xl px-8 h-12 font-bold text-sm uppercase tracking-widest hover:bg-muted/50"
          >
            Cancel
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
