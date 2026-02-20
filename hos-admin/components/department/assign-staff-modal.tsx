"use client"

import * as React from "react"
import { X, Search } from "lucide-react"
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
import { ScrollArea } from "@/components/ui/scroll-area"
import { api } from "@/lib/api"

interface StaffRow {
  _id?: string
  firstName?: string
  lastName?: string
  role?: string
  department?: { name?: string }
}

interface DeptRow {
  _id?: string
  name?: string
}

interface AssignStaffModalProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  departmentName?: string
  departmentId?: string
  onAssigned?: () => void
}

export function AssignStaffModal({ isOpen, onOpenChange, departmentName, departmentId, onAssigned }: AssignStaffModalProps) {
  const [departments, setDepartments] = React.useState<DeptRow[]>([])
  const [staff, setStaff] = React.useState<StaffRow[]>([])
  const [search, setSearch] = React.useState("")
  const [selectedDeptId, setSelectedDeptId] = React.useState<string>(departmentId || "")
  const [assigning, setAssigning] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (!isOpen) return
    setSelectedDeptId(departmentId || "")
    api.get<DeptRow[]>("/departments").then((r) => setDepartments(Array.isArray(r.data) ? r.data : [])).catch(() => setDepartments([]))
    Promise.all([
      api.get<StaffRow[]>("/users/role/DOCTOR"),
      api.get<StaffRow[]>("/users/role/NURSE"),
      api.get<StaffRow[]>("/users/role/LAB_TECHNICIAN"),
      api.get<StaffRow[]>("/users/role/PHARMACIST"),
    ]).then((responses) => {
      const all: StaffRow[] = []
      responses.forEach((r) => { if (Array.isArray(r.data)) all.push(...r.data) })
      setStaff(all)
    }).catch(() => setStaff([]))
  }, [isOpen, departmentId])

  const targetDeptId = departmentId || selectedDeptId
  const filteredStaff = staff.filter((s) => {
    const name = [s.firstName, s.lastName].filter(Boolean).join(" ").toLowerCase()
    return !search || name.includes(search.toLowerCase()) || (s.role || "").toLowerCase().includes(search.toLowerCase())
  })

  const handleAssign = (userId: string) => {
    if (!targetDeptId) return
    setAssigning(userId)
    api.post(`/departments/${targetDeptId}/assign-staff`, { userId })
      .then(() => { onAssigned?.(); onOpenChange(false) })
      .catch(() => {})
      .finally(() => setAssigning(null))
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className="max-w-2xl p-0 overflow-hidden border-none shadow-2xl rounded-2xl">
        <DialogHeader className="p-6 pb-2 border-b border-border/40">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-xl font-black">
              {departmentName ? `Assign Staff to ${departmentName} Department` : "Assign Staff to Department"}
            </DialogTitle>
            <Button variant="ghost" size="icon" onClick={() => onOpenChange(false)} className="rounded-xl hover:bg-muted/50">
              <X className="w-5 h-5" />
            </Button>
          </div>
        </DialogHeader>

        <div className="p-8 space-y-6">
          {!departmentName && (
            <div className="space-y-2">
              <Label className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Select Department *</Label>
              <Select value={selectedDeptId} onValueChange={setSelectedDeptId}>
                <SelectTrigger className="bg-white border-border/60 rounded-xl h-12 shadow-none">
                  <SelectValue placeholder="Select Department" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-border/40 shadow-xl">
                  {departments.map((d) => (
                    <SelectItem key={d._id} value={d._id || ""} className="rounded-lg font-bold text-sm uppercase">{d.name || "—"}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-sm font-bold text-muted-foreground uppercase tracking-wider px-1">Search Staff</Label>
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input 
                  placeholder="Search by name or role" 
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-11 bg-white border-border/60 rounded-xl h-11 shadow-none focus-visible:ring-1 focus-visible:ring-primary/20" 
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-bold text-muted-foreground uppercase tracking-wider px-1">Available Staff</Label>
              <ScrollArea className="h-64 rounded-xl border border-border/40 p-1">
                <div className="space-y-1">
                  {filteredStaff.length === 0 && <div className="py-8 text-center text-muted-foreground text-sm">No staff found</div>}
                  {filteredStaff.map((s) => {
                    const name = [s.firstName, s.lastName].filter(Boolean).join(" ") || "—"
                    const dept = s.department?.name || "—"
                    const id = s._id || ""
                    return (
                    <div key={id} className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/30 transition-all border border-transparent hover:border-border/40">
                      <div>
                        <h4 className="font-bold text-sm text-foreground">{name}</h4>
                        <p className="text-[10px] font-medium text-muted-foreground">{s.role || "—"} • {dept}</p>
                      </div>
                      <Button 
                        disabled={!targetDeptId || assigning === id}
                        onClick={() => handleAssign(id)}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-black text-[10px] uppercase tracking-widest h-8 px-4 rounded-lg shadow-none"
                      >
                        {assigning === id ? "..." : "Assign"}
                      </Button>
                    </div>
                  )})}
                </div>
              </ScrollArea>
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-border/40 bg-muted/5 flex items-center justify-end">
          <Button 
            variant="ghost" 
            onClick={() => onOpenChange(false)} 
            className="rounded-xl px-8 h-10 font-bold text-sm uppercase tracking-widest hover:bg-muted/50"
          >
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
