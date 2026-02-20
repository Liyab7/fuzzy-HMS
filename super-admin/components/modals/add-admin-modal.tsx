"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { api } from "@/lib/api"

interface AddAdminModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreated?: () => void
}

interface HospitalRow {
  _id?: string
  name?: string
}

const ROLES = [
  { value: "HOSPITAL_ADMIN", label: "Hospital Admin" },
  { value: "DOCTOR", label: "Doctor" },
  { value: "NURSE", label: "Nurse" },
  { value: "LAB_TECHNICIAN", label: "Lab Technician" },
  { value: "PHARMACIST", label: "Pharmacist" },
  { value: "CARE_COORDINATOR", label: "Care Coordinator" },
]

export function AddAdminModal({ open, onOpenChange, onCreated }: AddAdminModalProps) {
  const [fullName, setFullName] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [phone, setPhone] = React.useState("")
  const [role, setRole] = React.useState("")
  const [hospital, setHospital] = React.useState("")
  const [hospitals, setHospitals] = React.useState<HospitalRow[]>([])
  const [submitting, setSubmitting] = React.useState(false)
  const [error, setError] = React.useState("")

  React.useEffect(() => {
    if (open) {
      api.get<HospitalRow[]>("/hospitals").then((r) => setHospitals(Array.isArray(r.data) ? r.data : [])).catch(() => setHospitals([]))
    }
  }, [open])

  const reset = () => {
    setFullName("")
    setEmail("")
    setPhone("")
    setRole("")
    setHospital("")
    setError("")
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    const parts = fullName.trim().split(/\s+/)
    const firstName = parts[0] || ""
    const lastName = parts.slice(1).join(" ") || ""
    if (!firstName || !email || !role) {
      setError("Full name, email, and role are required.")
      return
    }
    setSubmitting(true)
    try {
      await api.post("/users", { email, firstName, lastName, role, phone: phone || undefined, hospital: hospital || undefined })
      reset()
      onOpenChange(false)
      onCreated?.()
    } catch (err: any) {
      setError(err?.message || "Failed to create user.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[500px] p-0 gap-0 border-none rounded-lg overflow-hidden shadow-2xl">
        <DialogHeader className="p-8 pb-4 relative bg-white border-b border-gray-50">
          <DialogTitle className="text-[18px] font-bold text-gray-900">Add New Admin</DialogTitle>
          <p className="text-[13px] text-gray-500 font-medium">Add a new Administrator to the PremierCare System</p>
        </DialogHeader>

        <div className="p-8 space-y-8 bg-white">
          {/* Personal Information */}
          <div className="space-y-4">
            <h3 className="text-[13px] font-bold text-gray-800">Personal Information</h3>
            
        <form onSubmit={handleSubmit} className="space-y-8">
          {error && <p className="text-sm text-red-600 font-medium">{error}</p>}
          {/* Personal Information */}
          <div className="space-y-4">
            <h3 className="text-[13px] font-bold text-gray-800">Personal Information</h3>
            
            <div className="space-y-1.5">
              <Label htmlFor="fullName" className="text-[12px] font-bold text-gray-500 uppercase tracking-tight">Full Name*</Label>
              <Input 
                id="fullName"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="eg: Obi Kwame"
                className="rounded-md h-10 border-gray-200 bg-white focus-visible:ring-1 focus-visible:ring-primary/20 transition-all font-medium text-[13px]"
              />
            </div>

            <div className="space-y-4">
               <h3 className="text-[13px] font-bold text-gray-800">Contact information</h3>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="email" className="text-[12px] font-bold text-gray-500 uppercase tracking-tight">Email Address*</Label>
                    <Input 
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="eg: user@example.com"
                      className="rounded-md h-10 border-gray-200 bg-white focus-visible:ring-1 focus-visible:ring-primary/20 transition-all font-medium text-[13px]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="phone" className="text-[12px] font-bold text-gray-500 uppercase tracking-tight">Phone Number</Label>
                    <Input 
                      id="phone"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+44 (123) 1234-5678"
                      className="rounded-md h-10 border-gray-200 bg-white focus-visible:ring-1 focus-visible:ring-primary/20 transition-all font-medium text-[13px]"
                    />
                  </div>
               </div>
            </div>
          </div>

          {/* Role & Assignment */}
          <div className="space-y-4">
            <h3 className="text-[13px] font-bold text-gray-800">Role & Assignment</h3>
            
            <div className="space-y-1.5">
              <Label className="text-[12px] font-bold text-gray-500 uppercase tracking-tight">Channel assignment (Hospital)</Label>
              <Select value={hospital} onValueChange={setHospital}>
                <SelectTrigger className="rounded-md h-10 border-gray-200 bg-white text-[13px] font-medium">
                  <SelectValue placeholder="Select hospital" />
                </SelectTrigger>
                <SelectContent className="rounded-md border-gray-100 shadow-xl font-medium">
                  {hospitals.map((h) => (
                    <SelectItem key={h._id} value={h._id!}>{h.name || "—"}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-[12px] font-bold text-gray-500 uppercase tracking-tight">Role*</Label>
              <Select value={role} onValueChange={setRole}>
                <SelectTrigger className="rounded-md h-10 border-gray-200 bg-white text-[13px] font-medium">
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent className="rounded-md border-gray-100 shadow-xl font-medium">
                  {ROLES.map((r) => (
                    <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4">
            <Button 
              type="button"
              variant="outline" 
              onClick={() => onOpenChange(false)}
              className="rounded-md px-6 h-10 font-bold border-gray-200 text-gray-400 bg-gray-50/50 hover:bg-gray-100 transition-all text-[13px]"
            >
              Cancel
            </Button>
            <Button 
              type="submit"
              disabled={submitting}
              className="rounded-md px-6 h-10 font-bold bg-[#22C55E] hover:bg-green-600 text-white transition-all text-[13px] disabled:opacity-50"
            >
              {submitting ? "Adding…" : "Add Admin"}
            </Button>
          </div>
        </form>
        </div>
      </DialogContent>
    </Dialog>
  )
}
