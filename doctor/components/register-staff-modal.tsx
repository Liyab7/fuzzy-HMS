"use client"

import * as React from "react"
import { X, Users, UserRound, FlaskConical, Pill, Upload, CalendarIcon } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ScrollArea } from "@/components/ui/scroll-area"

interface RegisterStaffModalProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  defaultType?: "Doctors" | "Nurses" | "Lab Technicians" | "Pharmacists"
}

export function RegisterStaffModal({ isOpen, onOpenChange, defaultType = "Doctors" }: RegisterStaffModalProps) {
  const [selectedType, setSelectedType] = React.useState(defaultType)

  const staffTypes = [
    { id: "Doctors", label: "Doctor", icon: Users },
    { id: "Nurses", label: "Nurse", icon: UserRound },
    { id: "Lab Technicians", label: "Lab Technician", icon: FlaskConical },
    { id: "Pharmacists", label: "Pharmacist", icon: Pill },
  ]

  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className="max-w-4xl max-h-[90vh] p-0 overflow-hidden border-none shadow-2xl rounded-2xl">
        <DialogHeader className="p-6 pb-2 border-b border-border/40">
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-xl font-black">Register New Staff Member</DialogTitle>
              <p className="text-sm text-muted-foreground font-medium mt-1">Add a new doctor, nurse, pharmacist, or lab technician</p>
            </div>
            <Button variant="ghost" size="icon" onClick={() => onOpenChange(false)} className="rounded-xl hover:bg-muted/50">
              <X className="w-5 h-5" />
            </Button>
          </div>
        </DialogHeader>

        <ScrollArea className="h-full max-h-[calc(90vh-140px)]">
          <div className="p-8 space-y-10">
            {/* Staff Type */}
            <div className="space-y-4">
              <Label className="text-sm font-bold uppercase tracking-wider text-muted-foreground px-1">Staff Type</Label>
              <div className="grid grid-cols-4 gap-4">
                {staffTypes.map((type) => (
                  <button
                    key={type.id}
                    onClick={() => setSelectedType(type.id as any)}
                    className={`flex flex-col items-center justify-center p-6 rounded-2xl border-2 transition-all gap-3 ${
                      selectedType === type.id
                        ? "border-green-500 bg-green-50/50 text-foreground shadow-none"
                        : "border-border/40 bg-white hover:bg-muted/20 text-muted-foreground shadow-none"
                    }`}
                  >
                    <type.icon className={`w-6 h-6 ${selectedType === type.id ? "text-green-600" : "text-muted-foreground"}`} />
                    <span className="text-sm font-bold uppercase tracking-widest leading-none">{type.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Personal Information */}
            <div className="space-y-6">
              <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground border-b border-border/40 pb-2">Personal Information</h3>
              <div className="grid grid-cols-2 gap-x-6 gap-y-4">
                <div className="space-y-2 col-span-2">
                  <Label className="text-sm font-bold text-muted-foreground">Full Name *</Label>
                  <Input placeholder="Enter full name" className="bg-white border-border/60 rounded-xl h-12 shadow-none focus-visible:ring-1 focus-visible:ring-primary/20" />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-bold text-muted-foreground">Email *</Label>
                  <Input type="email" placeholder="example@hospital.com" className="bg-white border-border/60 rounded-xl h-12 shadow-none focus-visible:ring-1 focus-visible:ring-primary/20" />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-bold text-muted-foreground">Phone Number *</Label>
                  <Input placeholder="+233 XXX XXX XXX" className="bg-white border-border/60 rounded-xl h-12 shadow-none focus-visible:ring-1 focus-visible:ring-primary/20" />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-bold text-muted-foreground">Date of Birth *</Label>
                  <div className="relative">
                    <Input type="date" className="bg-white border-border/60 rounded-xl h-12 shadow-none focus-visible:ring-1 focus-visible:ring-primary/20 pr-10" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-bold text-muted-foreground">Gender *</Label>
                  <Select>
                    <SelectTrigger className="bg-white border-border/60 rounded-xl h-12 shadow-none focus:ring-1 focus:ring-primary/20">
                      <SelectValue placeholder="Select Gender" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border-border/40 shadow-xl">
                      <SelectItem value="male" className="rounded-lg font-bold text-sm uppercase">Male</SelectItem>
                      <SelectItem value="female" className="rounded-lg font-bold text-sm uppercase">Female</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2 col-span-2">
                  <Label className="text-sm font-bold text-muted-foreground">Address</Label>
                  <Input placeholder="Enter physical address" className="bg-white border-border/60 rounded-xl h-12 shadow-none focus-visible:ring-1 focus-visible:ring-primary/20" />
                </div>
              </div>
            </div>

            {/* Professional Qualifications */}
            <div className="space-y-6">
              <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground border-b border-border/40 pb-2">Professional Qualifications</h3>
              <div className="grid grid-cols-2 gap-x-6 gap-y-4">
                <div className="space-y-2">
                  <Label className="text-sm font-bold text-muted-foreground">Degree *</Label>
                  <Input placeholder="e.g. BSc Nursing" className="bg-white border-border/60 rounded-xl h-12 shadow-none focus-visible:ring-1 focus-visible:ring-primary/20" />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-bold text-muted-foreground">Institution *</Label>
                  <Input placeholder="University name" className="bg-white border-border/60 rounded-xl h-12 shadow-none focus-visible:ring-1 focus-visible:ring-primary/20" />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-bold text-muted-foreground">Graduation Year *</Label>
                  <Input placeholder="YYYY" className="bg-white border-border/60 rounded-xl h-12 shadow-none focus-visible:ring-1 focus-visible:ring-primary/20" />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-bold text-muted-foreground">Specialization *</Label>
                  <Input placeholder="e.g. Pediatrics" className="bg-white border-border/60 rounded-xl h-12 shadow-none focus-visible:ring-1 focus-visible:ring-primary/20" />
                </div>
                <div className="space-y-2 col-span-2">
                  <Label className="text-sm font-bold text-muted-foreground">Additional Certifications</Label>
                  <Textarea placeholder="List any additional certifications or training" className="bg-white border-border/60 rounded-xl min-h-[100px] shadow-none focus-visible:ring-1 focus-visible:ring-primary/20" />
                </div>
              </div>
            </div>

            {/* License Details */}
            <div className="space-y-6">
              <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground border-b border-border/40 pb-2">License Details</h3>
              <div className="grid grid-cols-2 gap-x-6 gap-y-4">
                <div className="space-y-2">
                  <Label className="text-sm font-bold text-muted-foreground">License Number *</Label>
                  <Input placeholder="Enter license registration number" className="bg-white border-border/60 rounded-xl h-12 shadow-none focus-visible:ring-1 focus-visible:ring-primary/20" />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-bold text-muted-foreground">Issuing Body *</Label>
                  <Input placeholder="e.g. Medical Council" className="bg-white border-border/60 rounded-xl h-12 shadow-none focus-visible:ring-1 focus-visible:ring-primary/20" />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-bold text-muted-foreground">Issue Date *</Label>
                  <Input type="date" className="bg-white border-border/60 rounded-xl h-12 shadow-none focus-visible:ring-1 focus-visible:ring-primary/20" />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-bold text-muted-foreground">Expiry Date *</Label>
                  <Input type="date" className="bg-white border-border/60 rounded-xl h-12 shadow-none focus-visible:ring-1 focus-visible:ring-primary/20" />
                </div>
              </div>
            </div>

            {/* Employment Details */}
            <div className="space-y-6">
              <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground border-b border-border/40 pb-2">Employment Details</h3>
              <div className="grid grid-cols-2 gap-x-6 gap-y-4">
                <div className="space-y-2">
                  <Label className="text-sm font-bold text-muted-foreground">Employment Date *</Label>
                  <Input type="date" className="bg-white border-border/60 rounded-xl h-12 shadow-none focus-visible:ring-1 focus-visible:ring-primary/20" />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-bold text-muted-foreground">Contract Type *</Label>
                  <Select>
                    <SelectTrigger className="bg-white border-border/60 rounded-xl h-12 shadow-none">
                      <SelectValue placeholder="Select Type" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border-border/40 shadow-xl">
                      <SelectItem value="full-time" className="rounded-lg font-bold text-sm uppercase">Full Time</SelectItem>
                      <SelectItem value="part-time" className="rounded-lg font-bold text-sm uppercase">Part Time</SelectItem>
                      <SelectItem value="contract" className="rounded-lg font-bold text-sm uppercase">Contract</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-bold text-muted-foreground">Department *</Label>
                  <Select>
                    <SelectTrigger className="bg-white border-border/60 rounded-xl h-12 shadow-none">
                      <SelectValue placeholder="Select Department" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border-border/40 shadow-xl">
                      <SelectItem value="cardiology" className="rounded-lg font-bold text-sm uppercase">Cardiology</SelectItem>
                      <SelectItem value="pediatrics" className="rounded-lg font-bold text-sm uppercase">Pediatrics</SelectItem>
                      <SelectItem value="emergency" className="rounded-lg font-bold text-sm uppercase">Emergency</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-bold text-muted-foreground">Monthly Salary *</Label>
                  <Input placeholder="Enter amount in GHS" className="bg-white border-border/60 rounded-xl h-12 shadow-none focus-visible:ring-1 focus-visible:ring-primary/20" />
                </div>
              </div>
            </div>

            {/* Schedule Preferences */}
            <div className="space-y-6">
              <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground border-b border-border/40 pb-2">Schedule Preferences</h3>
              <div className="space-y-4">
                <Label className="text-sm font-bold text-muted-foreground px-1">Active Days</Label>
                <div className="flex flex-wrap gap-2">
                  {days.map((day) => (
                    <button
                      key={day}
                      className="px-6 py-2 rounded-xl border border-border/60 bg-white text-[11px] font-bold uppercase tracking-wider hover:bg-muted/30 transition-all"
                    >
                      {day}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-bold text-muted-foreground">Preferred Shift *</Label>
                <Select>
                  <SelectTrigger className="bg-white border-border/60 rounded-xl h-12 shadow-none">
                    <SelectValue placeholder="Select Shift" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-border/40 shadow-xl">
                    <SelectItem value="morning" className="rounded-lg font-bold text-sm uppercase">Morning (08:00 - 16:00)</SelectItem>
                    <SelectItem value="afternoon" className="rounded-lg font-bold text-sm uppercase">Afternoon (14:00 - 22:00)</SelectItem>
                    <SelectItem value="night" className="rounded-lg font-bold text-sm uppercase">Night (22:00 - 06:00)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Emergency Contact Information */}
            <div className="space-y-6">
              <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground border-b border-border/40 pb-2">Emergency Contact Information</h3>
              <div className="grid grid-cols-2 gap-x-6 gap-y-4">
                <div className="space-y-2">
                  <Label className="text-sm font-bold text-muted-foreground">Contact Name *</Label>
                  <Input placeholder="Full name of contact" className="bg-white border-border/60 rounded-xl h-12 shadow-none focus-visible:ring-1 focus-visible:ring-primary/20" />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-bold text-muted-foreground">Relationship *</Label>
                  <Input placeholder="e.g. Spouse, Parent" className="bg-white border-border/60 rounded-xl h-12 shadow-none focus-visible:ring-1 focus-visible:ring-primary/20" />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-bold text-muted-foreground">Phone Number *</Label>
                  <Input placeholder="+233 XXX XXX XXX" className="bg-white border-border/60 rounded-xl h-12 shadow-none focus-visible:ring-1 focus-visible:ring-primary/20" />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-bold text-muted-foreground">Address *</Label>
                  <Input placeholder="Contact's physical address" className="bg-white border-border/60 rounded-xl h-12 shadow-none focus-visible:ring-1 focus-visible:ring-primary/20" />
                </div>
              </div>
            </div>

            {/* Documents Upload */}
            <div className="space-y-6">
              <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground border-b border-border/40 pb-2">Documents Upload</h3>
              <div className="grid grid-cols-3 gap-6">
                {["CV / Resume *", "Certificate copy *", "License Copy *"].map((doc) => (
                  <div key={doc} className="space-y-2">
                    <Label className="text-sm font-bold text-muted-foreground">{doc}</Label>
                    <div className="border-2 border-dashed border-border/60 rounded-2xl p-6 flex flex-col items-center justify-center gap-2 hover:bg-muted/10 hover:border-primary/20 transition-all cursor-pointer group">
                      <div className="w-10 h-10 rounded-xl bg-muted/30 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Upload className="w-5 h-5 text-muted-foreground" />
                      </div>
                      <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest text-center">Click to upload</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </ScrollArea>

        <div className="p-6 border-t border-border/40 bg-muted/5 flex items-center justify-end gap-3 rounded-b-2xl">
          <Button variant="ghost" onClick={() => onOpenChange(false)} className="rounded-xl px-8 font-bold text-sm uppercase tracking-widest hover:bg-muted/50">
            Cancel
          </Button>
          <Button className="bg-green-600 hover:bg-green-700 text-white rounded-xl px-8 font-black text-sm uppercase tracking-widest h-12 shadow-none">
            Register Staff Member
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
