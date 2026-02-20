"use client"

import * as React from "react"
import { 
  Search, Plus, User, Phone, Mail, MapPin, 
  Calendar, Activity, Pill, AlertCircle, 
  ChevronRight, ChevronLeft, Upload, X,
  CheckCircle2, ShieldCheck, UserPlus, Info, FileText, Users, Clock3, Heart, ArrowLeft
} from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { api, getMe } from "@/lib/api"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogFooter
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"

interface PatientRow {
  _id?: string
  user?: { _id?: string; firstName?: string; lastName?: string; phone?: string; email?: string }
  firstName?: string
  lastName?: string
  phone?: string
  pvid?: string
  dateOfBirth?: string
  gender?: string
  familyDoctor?: { firstName?: string; lastName?: string }
  createdAt?: string
}

interface AptItem {
  _id?: string
  patient?: { _id?: string } | string
  appointmentDate?: string
  appointmentTime?: string
  status?: string
}

function getAge(dob?: string) {
  if (!dob) return "—"
  const birth = new Date(dob)
  const now = new Date()
  return `${Math.floor((now.getTime() - birth.getTime()) / (365.25 * 24 * 60 * 60 * 1000))} years`
}

function formatRelativeDate(d: Date) {
  const now = new Date()
  const diff = Math.floor((now.getTime() - d.getTime()) / (24 * 60 * 60 * 1000))
  if (diff === 0) return "Today"
  if (diff === 1) return "Yesterday"
  if (diff < 7) return `${diff} days ago`
  return d.toLocaleDateString("en-GB", { month: "short", day: "numeric", year: "numeric" })
}

export default function PatientsPage() {
  const [isModalOpen, setIsModalOpen] = React.useState(false)
  const [isSuccessModalOpen, setIsSuccessModalOpen] = React.useState(false)
  const [createdPatient, setCreatedPatient] = React.useState<PatientRow | null>(null)
  const [currentStep, setCurrentStep] = React.useState(1)
  const [patients, setPatients] = React.useState<PatientRow[]>([])
  const [search, setSearch] = React.useState("")
  const [aptStats, setAptStats] = React.useState<Record<string, { lastVisit: string; nextAppointment?: string }>>({})

  React.useEffect(() => {
    api.get<{ patients?: PatientRow[]; total?: number }>(`/patients?limit=50${search ? `&search=${encodeURIComponent(search)}` : ""}`)
      .then((r) => setPatients(r.data?.patients || []))
      .catch(() => setPatients([]))
  }, [search])

  React.useEffect(() => {
    getMe().then(setMe)
    api.get<{ myPatientsCount?: number }>("/dashboard/stats").then((r) => setStats(r.data || {})).catch(() => {})
    api.get<{ _id?: string; firstName?: string; lastName?: string }[]>("/users/role/DOCTOR")
      .then((r) => setDoctors(Array.isArray(r.data) ? r.data : []))
      .catch(() => setDoctors([]))
  }, [])

  React.useEffect(() => {
    api.get<{ appointments?: AptItem[] }>("/appointments?limit=500")
      .then((r) => {
        const apts = Array.isArray(r.data?.appointments) ? r.data.appointments : []
        const today = new Date().toISOString().slice(0, 10)
        const map: Record<string, { lastVisit: string; nextAppointment?: string }> = {}
        const byPatient: Record<string, AptItem[]> = {}
        for (const a of apts) {
          const pid = typeof a.patient === "object" && a.patient?._id ? String(a.patient._id) : a.patient ? String(a.patient) : ""
          if (!pid) continue
          if (!byPatient[pid]) byPatient[pid] = []
          byPatient[pid].push(a)
        }
        for (const pid of Object.keys(byPatient)) {
          const list = byPatient[pid]
          const completed = list.filter((x) => x.status === "completed").sort((a, b) => new Date(b.appointmentDate || 0).getTime() - new Date(a.appointmentDate || 0).getTime())
          const upcoming = list
            .filter((x) => (x.status === "pending" || x.status === "confirmed") && (x.appointmentDate || "").slice(0, 10) >= today)
            .sort((a, b) => new Date(a.appointmentDate || 0).getTime() - new Date(b.appointmentDate || 0).getTime())
          const lastVisit = completed[0]?.appointmentDate ? formatRelativeDate(new Date(completed[0].appointmentDate)) : "—"
          const nextAppointment = upcoming[0]?.appointmentDate
            ? `${new Date(upcoming[0].appointmentDate).toLocaleDateString("en-GB", { month: "short", day: "numeric" })}${upcoming[0].appointmentTime ? `, ${upcoming[0].appointmentTime}` : ""}`
            : undefined
          map[pid] = { lastVisit, nextAppointment }
        }
        setAptStats(map)
      })
      .catch(() => setAptStats({}))
  }, [])

  const totalCount = patients.length

  const [formData, setFormData] = React.useState<{ fullName?: string; phone?: string; email?: string; dateOfBirth?: string; gender?: string; bloodGroup?: string }>({})
  const [me, setMe] = React.useState<{ _id?: string; firstName?: string; lastName?: string } | null>(null)
  const [stats, setStats] = React.useState<{ myPatientsCount?: number }>({})
  const [doctors, setDoctors] = React.useState<{ _id?: string; firstName?: string; lastName?: string }[]>([])

  const handleCreatePatient = async () => {
    const parts = (formData.fullName || "").trim().split(/\s+/).filter(Boolean)
    const firstName = parts[0] || ""
    const lastName = parts.slice(1).join(" ") || ""
    if (!firstName && !lastName) {
      setCurrentStep(1)
      return
    }
    setIsModalOpen(false)
    try {
      const res = await api.post<PatientRow>("/patients", {
        firstName: firstName || "Patient",
        lastName: lastName || " ",
        phone: formData.phone || undefined,
        email: formData.email || undefined,
        dateOfBirth: formData.dateOfBirth || undefined,
        gender: formData.gender || undefined,
        bloodGroup: formData.bloodGroup || undefined,
      })
      if (res.success && res.data) {
        setCreatedPatient(res.data)
        setPatients((prev) => [res.data!, ...prev])
      } else {
        setCreatedPatient(null)
      }
    } catch {
      setCreatedPatient(null)
    }
    setIsSuccessModalOpen(true)
  }

  const resetFormAndModal = () => {
    setFormData({})
    setCreatedPatient(null)
    setCurrentStep(1)
  }

  const handleNext = () => setCurrentStep((prev) => Math.min(prev + 1, 4))
  const handleBack = () => setCurrentStep((prev) => Math.max(prev - 1, 1))

  const resetModal = () => {
    setIsModalOpen(false)
    setTimeout(() => { setCurrentStep(1); setFormData({}) }, 300)
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#F8FAFC]">
      {/* Header */}
      <div className="flex items-center justify-between px-8 py-8 bg-white border-b border-border/40 sticky top-0 z-20">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight leading-none">Patient Management</h1>
          <p className="text-[14px] font-medium text-gray-400 mt-2">Manage and view all patient records</p>
        </div>
        <Button 
          onClick={() => setIsModalOpen(true)}
          className="bg-[#3B82F6] hover:bg-blue-600 text-white font-black h-11 px-8 rounded-xl border-none shadow-lg shadow-blue-100 gap-2"
        >
          <Plus className="w-5 h-5" /> Add New Patient
        </Button>
      </div>

      <main className="p-8 max-w-[1400px] mx-auto w-full space-y-8">
        {/* Search */}
        <div className="relative max-w-2xl">
           <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
           <Input 
              placeholder="Search by name, ID or phone numbers" 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-12 pl-11 bg-white border-gray-100 rounded-xl font-medium focus-visible:ring-primary/20 shadow-sm"
           />
        </div>

        {/* Tabs & Filters */}
        <div className="space-y-6">
          <Tabs defaultValue="all" className="w-full">
            <TabsList className="bg-gray-100/50 p-1 rounded-2xl border-none h-auto w-fit">
              <TabsTrigger value="all" className="rounded-xl px-8 py-2.5 font-bold text-[13px] data-[state=active]:bg-green-500 data-[state=active]:text-white shadow-none transition-all">All Patients ({totalCount})</TabsTrigger>
              <TabsTrigger value="assigned" className="rounded-xl px-8 py-2.5 font-bold text-[13px] data-[state=active]:bg-green-500 data-[state=active]:text-white shadow-none transition-all">Assigned Patients ({patients.filter((p) => p.familyDoctor).length})</TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="flex items-center gap-2">
            <Badge className="bg-green-500 text-white border-none px-4 py-1.5 rounded-lg font-black text-[10px] uppercase tracking-widest cursor-pointer">All ({totalCount})</Badge>
            <Badge className="bg-white text-gray-400 border border-gray-100 px-4 py-1.5 rounded-lg font-black text-[10px] uppercase tracking-widest cursor-pointer hover:bg-gray-50 transition-colors">Family Doctor ({patients.filter((p) => p.familyDoctor).length})</Badge>
            <Badge className="bg-white text-gray-400 border border-gray-100 px-4 py-1.5 rounded-lg font-black text-[10px] uppercase tracking-widest cursor-pointer hover:bg-gray-50 transition-colors">Personal Doctor</Badge>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
           <PatientStatCard label="Total Assigned" value={String(patients.filter((p) => p.familyDoctor).length)} icon={UserPlus} color="blue" />
           <PatientStatCard label="Family Doctor" value={String(patients.filter((p) => p.familyDoctor).length)} icon={Users} color="green" />
           <PatientStatCard label="Personal Doctor" value={String(stats.myPatientsCount ?? 0)} icon={Users} color="purple" />
           <PatientStatCard label="Active Patients" value={String(totalCount)} icon={Heart} color="red" />
        </div>

        {/* Patient List */}
        <div className="space-y-4">
           {patients.length === 0 && (
             <div className="bg-white border border-gray-100 rounded-[32px] p-12 text-center text-gray-400 font-bold">No patients found</div>
           )}
           {patients.map((p) => {
             const name = [p.firstName, p.lastName].filter(Boolean).join(" ").trim() || [p.user?.firstName, p.user?.lastName].filter(Boolean).join(" ").trim() || "—"
             const phone = p.phone || p.user?.phone || "+233 —"
             const userId = p.user?._id ? String(p.user._id) : ""
             const stats = userId ? aptStats[userId] : null
             const lastVisit = stats?.lastVisit ?? "—"
             const nextAppointment = stats?.nextAppointment
             const assignedDate = p.createdAt ? new Date(p.createdAt).toLocaleDateString("en-GB", { month: "short", day: "numeric", year: "numeric" }) : "—"
             return (
               <PatientListItem 
                 key={p._id}
                 id={p._id || ""}
                 name={name}
                 patientId={p.pvid || p._id || "—"}
                 age={getAge(p.dateOfBirth)}
                 gender={p.gender ? p.gender.charAt(0).toUpperCase() + p.gender.slice(1) : "—"}
                 phone={phone}
                 lastVisit={lastVisit}
                 doctorType={p.familyDoctor ? "Family Doctor" : "Personal Doctor"}
                 familyMembers={undefined}
                 assignedDate={assignedDate}
                 nextAppointment={nextAppointment}
                 status="Active"
               />
             )
           })}
        </div>
      </main>

      {/* Add New Patient Modal */}
      <Dialog open={isModalOpen} onOpenChange={resetModal}>
        <DialogContent showCloseButton={false} className="max-w-2xl p-0 overflow-hidden border-none rounded-[40px] shadow-2xl bg-white max-h-[95vh] flex flex-col">
          <DialogHeader className="p-8 pb-4 flex flex-row items-center justify-between shrink-0">
             <div>
                <DialogTitle className="text-xl font-black text-gray-900 tracking-tight leading-none">Add New Patient</DialogTitle>
                <p className="text-[13px] text-gray-400 font-bold mt-2">Fill in the patient details to create a new record</p>
             </div>
             <Button 
               variant="ghost" 
               size="icon" 
               className="rounded-full h-10 w-10 text-gray-400 hover:bg-gray-50"
               onClick={resetModal}
             >
                <X className="w-6 h-6" />
             </Button>
          </DialogHeader>

          <form data-patient-form className="flex-1 overflow-y-auto p-10 pt-4 space-y-10 custom-scrollbar">
             {/* Progress Bar */}
             <div className="flex items-center gap-2">
                {[1, 2, 3, 4].map((step) => (
                  <div 
                    key={step} 
                    className={cn(
                      "h-1.5 flex-1 rounded-full bg-gray-100 transition-all",
                      step <= currentStep && "bg-green-500"
                    )} 
                  />
                ))}
             </div>

             {/* Step 1: Patient Information */}
             {currentStep === 1 && (
               <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-300">
                  <div className="flex flex-col items-center gap-4 py-4">
                     <div className="w-24 h-24 rounded-full bg-blue-50 border-2 border-dashed border-blue-200 flex flex-col items-center justify-center text-blue-500 cursor-pointer hover:bg-blue-100 transition-colors">
                        <Upload className="w-6 h-6 mb-1" />
                        <span className="text-[10px] font-black uppercase tracking-widest">Upload Photo</span>
                     </div>
                  </div>

                  <div className="grid grid-cols-1 gap-6">
                     <div className="space-y-2">
                        <Label className="text-[11px] font-black text-gray-400 uppercase tracking-widest">Full Name *</Label>
                        <Input name="fullName" value={formData.fullName ?? ""} onChange={(e) => setFormData((p) => ({ ...p, fullName: e.target.value }))} placeholder="Enter patient's name" className="h-14 bg-gray-50 border-none rounded-2xl font-bold px-5" />
                     </div>
                     <div className="grid grid-cols-2 gap-6">
                        <div className="space-y-2">
                           <Label className="text-[11px] font-black text-gray-400 uppercase tracking-widest">Date of Birth *</Label>
                           <Input name="dateOfBirth" type="date" value={formData.dateOfBirth ?? ""} onChange={(e) => setFormData((p) => ({ ...p, dateOfBirth: e.target.value }))} className="h-14 bg-gray-50 border-none rounded-2xl font-bold px-5" />
                        </div>
                        <div className="space-y-2">
                           <Label className="text-[11px] font-black text-gray-400 uppercase tracking-widest">Gender *</Label>
                           <Select name="gender" value={formData.gender ?? ""} onValueChange={(v) => setFormData((p) => ({ ...p, gender: v }))}>
                              <SelectTrigger className="h-14 bg-gray-50 border-none rounded-2xl font-bold px-5">
                                 <SelectValue placeholder="Select gender" />
                              </SelectTrigger>
                              <SelectContent className="rounded-2xl">
                                 <SelectItem value="male">Male</SelectItem>
                                 <SelectItem value="female">Female</SelectItem>
                                 <SelectItem value="other">Other</SelectItem>
                              </SelectContent>
                           </Select>
                        </div>
                     </div>
                     <div className="space-y-2">
                        <Label className="text-[11px] font-black text-gray-400 uppercase tracking-widest">Blood Group</Label>
                        <Select name="bloodGroup" value={formData.bloodGroup ?? ""} onValueChange={(v) => setFormData((p) => ({ ...p, bloodGroup: v }))}>
                           <SelectTrigger className="h-14 bg-gray-50 border-none rounded-2xl font-bold px-5">
                              <SelectValue placeholder="Select blood group" />
                           </SelectTrigger>
                           <SelectContent className="rounded-2xl">
                              <SelectItem value="a+">A+</SelectItem>
                              <SelectItem value="a-">A-</SelectItem>
                              <SelectItem value="b+">B+</SelectItem>
                              <SelectItem value="b-">B-</SelectItem>
                              <SelectItem value="o+">O+</SelectItem>
                              <SelectItem value="o-">O-</SelectItem>
                           </SelectContent>
                        </Select>
                     </div>
                  </div>
               </div>
             )}

             {/* Step 2: Contact Information */}
             {currentStep === 2 && (
               <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-300">
                  <div className="grid grid-cols-1 gap-6">
                     <div className="space-y-2">
                        <Label className="text-[11px] font-black text-gray-400 uppercase tracking-widest">Phone Number *</Label>
                        <Input name="phone" value={formData.phone ?? ""} onChange={(e) => setFormData((p) => ({ ...p, phone: e.target.value }))} placeholder="+233 00 000 0000" className="h-14 bg-gray-50 border-none rounded-2xl font-bold px-5" />
                     </div>
                     <div className="space-y-2">
                        <Label className="text-[11px] font-black text-gray-400 uppercase tracking-widest">Email Address</Label>
                        <Input name="email" type="email" value={formData.email ?? ""} onChange={(e) => setFormData((p) => ({ ...p, email: e.target.value }))} placeholder="email@example.com" className="h-14 bg-gray-50 border-none rounded-2xl font-bold px-5" />
                     </div>
                     <div className="space-y-2">
                        <Label className="text-[11px] font-black text-gray-400 uppercase tracking-widest">Address *</Label>
                        <Input placeholder="Enter full address" className="h-14 bg-gray-50 border-none rounded-2xl font-bold px-5" />
                     </div>
                     <div className="grid grid-cols-2 gap-6">
                        <div className="space-y-2">
                           <Label className="text-[11px] font-black text-gray-400 uppercase tracking-widest">City *</Label>
                           <Input placeholder="Enter city" className="h-14 bg-gray-50 border-none rounded-2xl font-bold px-5" />
                        </div>
                        <div className="space-y-2">
                           <Label className="text-[11px] font-black text-gray-400 uppercase tracking-widest">Region *</Label>
                           <Select>
                              <SelectTrigger className="h-14 bg-gray-50 border-none rounded-2xl font-bold px-5">
                                 <SelectValue placeholder="Select region" />
                              </SelectTrigger>
                              <SelectContent className="rounded-2xl">
                                 <SelectItem value="greater-accra">Greater Accra</SelectItem>
                                 <SelectItem value="ashanti">Ashanti</SelectItem>
                              </SelectContent>
                           </Select>
                        </div>
                     </div>
                  </div>

                  <div className="pt-6 space-y-6">
                     <h3 className="text-[13px] font-black text-gray-900 uppercase tracking-widest">Emergency Contact</h3>
                     <div className="grid grid-cols-2 gap-6">
                        <div className="space-y-2">
                           <Label className="text-[11px] font-black text-gray-400 uppercase tracking-widest">Contact Name *</Label>
                           <Input placeholder="Full name" className="h-14 bg-gray-50 border-none rounded-2xl font-bold px-5" />
                        </div>
                        <div className="space-y-2">
                           <Label className="text-[11px] font-black text-gray-400 uppercase tracking-widest">Relationship *</Label>
                           <Select>
                              <SelectTrigger className="h-14 bg-gray-50 border-none rounded-2xl font-bold px-5">
                                 <SelectValue placeholder="Select relationship" />
                              </SelectTrigger>
                              <SelectContent className="rounded-2xl">
                                 <SelectItem value="spouse">Spouse</SelectItem>
                                 <SelectItem value="parent">Parent</SelectItem>
                                 <SelectItem value="child">Child</SelectItem>
                                 <SelectItem value="other">Other</SelectItem>
                              </SelectContent>
                           </Select>
                        </div>
                        <div className="space-y-2 col-span-2">
                           <Label className="text-[11px] font-black text-gray-400 uppercase tracking-widest">Contact Phone Number *</Label>
                           <Input placeholder="Enter phone number" className="h-14 bg-gray-50 border-none rounded-2xl font-bold px-5" />
                        </div>
                     </div>
                  </div>
               </div>
             )}

             {/* Step 3: Clinical Background */}
             {currentStep === 3 && (
               <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-300">
                  <div className="bg-blue-50/50 border border-blue-100 p-6 rounded-[32px] space-y-2">
                     <h4 className="text-[14px] font-black text-blue-900 tracking-tight">Submit the facts you need</h4>
                     <p className="text-[12px] text-blue-600 font-medium">This will help us build a more accurate history for {`{patient name}`}</p>
                  </div>

                  <div className="space-y-6">
                     <div className="space-y-2">
                        <Label className="text-[11px] font-black text-gray-400 uppercase tracking-widest">Known Allergies</Label>
                        <Textarea 
                          placeholder="List any known allergies (medications, food, environment, etc.)" 
                          className="min-h-[100px] bg-gray-50 border-none rounded-2xl p-6 text-[14px] focus-visible:ring-primary/20 shadow-sm leading-relaxed"
                        />
                     </div>
                     <div className="space-y-2">
                        <Label className="text-[11px] font-black text-gray-400 uppercase tracking-widest">Chronic Conditions</Label>
                        <Textarea 
                          placeholder="List any chronic conditions or long term health issues" 
                          className="min-h-[100px] bg-gray-50 border-none rounded-2xl p-6 text-[14px] focus-visible:ring-primary/20 shadow-sm leading-relaxed"
                        />
                     </div>
                     <div className="space-y-2">
                        <Label className="text-[11px] font-black text-gray-400 uppercase tracking-widest">Current Medications</Label>
                        <Textarea 
                          placeholder="List current medications" 
                          className="min-h-[100px] bg-gray-50 border-none rounded-2xl p-6 text-[14px] focus-visible:ring-primary/20 shadow-sm leading-relaxed"
                        />
                     </div>
                  </div>
               </div>
             )}

             {/* Step 4: Finalize & Assign */}
             {currentStep === 4 && (
               <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-300">
                  <div className="bg-green-50 border border-green-100 p-6 rounded-[32px] space-y-2">
                     <h4 className="text-[14px] font-black text-green-900 tracking-tight">Submit the facts you need</h4>
                     <p className="text-[12px] text-green-600 font-medium">Your patient profile information is complete. Finalize to add to patient list.</p>
                  </div>

                  <div className="space-y-6">
                     <div className="space-y-2">
                        <Label className="text-[11px] font-black text-gray-400 uppercase tracking-widest">Doctor Type *</Label>
                        <Select>
                           <SelectTrigger className="h-14 bg-gray-50 border-none rounded-2xl font-bold px-5">
                              <SelectValue placeholder="Select doctor type" />
                           </SelectTrigger>
                           <SelectContent className="rounded-2xl">
                              <SelectItem value="general">General Physician</SelectItem>
                              <SelectItem value="specialist">Specialist</SelectItem>
                           </SelectContent>
                        </Select>
                     </div>

                     <div className="p-6 bg-gray-50 rounded-3xl flex items-center justify-between border-2 border-transparent hover:border-blue-100 transition-all cursor-pointer">
                        <div className="flex items-center gap-4">
                           <Checkbox id="assign-me-patient" className="w-5 h-5 rounded-md border-gray-200" />
                           <div>
                              <Label htmlFor="assign-me-patient" className="text-[14px] font-black text-gray-900 tracking-tight block">Assign to me</Label>
                              <p className="text-[11px] text-gray-400 font-bold uppercase tracking-tight mt-0.5">This patient will be assigned to You{me ? ` | Dr. ${[me.firstName, me.lastName].filter(Boolean).join(" ")}` : ""}</p>
                           </div>
                        </div>
                     </div>

                     <div className="space-y-2">
                        <Label className="text-[11px] font-black text-gray-400 uppercase tracking-widest">Select Doctor</Label>
                        <Select>
                           <SelectTrigger className="h-14 bg-gray-50 border-none rounded-2xl font-bold px-5">
                              <SelectValue placeholder="Choose a Doctor" />
                           </SelectTrigger>
                           <SelectContent className="rounded-2xl">
                              {doctors.map((d) => (
                                <SelectItem key={d._id} value={d._id || ""}>Dr. {[d.firstName, d.lastName].filter(Boolean).join(" ")}</SelectItem>
                              ))}
                           </SelectContent>
                        </Select>
                     </div>
                  </div>
               </div>
             )}
          </form>

          <DialogFooter className="p-8 bg-gray-50/50 flex sm:justify-between items-center gap-4 shrink-0 border-t border-gray-50">
             {currentStep > 1 ? (
                <Button 
                  variant="outline" 
                  onClick={handleBack}
                  className="h-14 px-10 rounded-2xl font-black text-[14px] text-gray-400 border-gray-100 hover:bg-gray-100 bg-white min-w-[150px]"
                >
                  Previous
                </Button>
             ) : <div />}
             
             {currentStep < 4 ? (
                <Button 
                  onClick={handleNext}
                  className="h-14 px-12 bg-[#22C55E] hover:bg-green-600 text-white font-black rounded-2xl text-[15px] shadow-lg shadow-green-100 min-w-[200px]"
                >
                  Next
                </Button>
             ) : (
                <Button 
                  onClick={handleCreatePatient}
                  className="h-14 px-12 bg-[#22C55E] hover:bg-green-600 text-white font-black rounded-2xl text-[15px] shadow-lg shadow-green-100 min-w-[200px]"
                >
                  Create Patient
                </Button>
             )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Success Modal */}
      <Dialog open={isSuccessModalOpen} onOpenChange={(open) => { setIsSuccessModalOpen(open); if (!open) resetFormAndModal() }}>
        <DialogContent showCloseButton={false} className="max-w-2xl p-0 overflow-hidden border-none rounded-[40px] shadow-2xl bg-white max-h-[95vh] flex flex-col">
          <DialogHeader className="p-8 pb-4 flex flex-row items-center justify-between shrink-0">
             <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-green-50 flex items-center justify-center text-[#22C55E]">
                   <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                   <DialogTitle className="text-xl font-black text-gray-900 tracking-tight">Patient Successfully Created</DialogTitle>
                   <p className="text-[13px] text-gray-400 font-bold">The patient record has been added</p>
                </div>
             </div>
             <Button 
               variant="ghost" 
               size="icon" 
               className="rounded-full h-10 w-10 text-gray-400"
               onClick={() => setIsSuccessModalOpen(false)}
             >
                <X className="w-6 h-6" />
             </Button>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto p-8 pt-4 space-y-8 custom-scrollbar">
             {/* Patient Summary Card - shown when createdPatient is available */}
             {createdPatient ? (
             <div className="bg-white border border-border/40 rounded-[32px] p-8 flex items-center justify-between shadow-sm relative overflow-hidden">
                <div className="flex items-center gap-6">
                   <div className="h-16 w-16 rounded-3xl bg-blue-50 flex items-center justify-center text-blue-500">
                      <User className="w-8 h-8" />
                   </div>
                   <div className="space-y-2">
                      <h3 className="text-[20px] font-black text-gray-900 tracking-tight">{[createdPatient.firstName, createdPatient.lastName, createdPatient.user?.firstName, createdPatient.user?.lastName].filter(Boolean).slice(0, 2).join(" ") || "Patient"}</h3>
                      <div className="flex items-center gap-3">
                         <span className="text-[12px] font-black text-gray-400 uppercase tracking-tight">{createdPatient.pvid || createdPatient._id || "—"}</span>
                         <div className="w-1.5 h-1.5 rounded-full bg-gray-200" />
                         <span className="text-[12px] font-bold text-gray-500">{getAge(createdPatient.dateOfBirth)} • {createdPatient.gender ? String(createdPatient.gender).charAt(0).toUpperCase() + String(createdPatient.gender).slice(1) : "—"}</span>
                      </div>
                      <p className="text-[13px] font-bold text-gray-700">{createdPatient.phone || createdPatient.user?.phone || "—"}</p>
                      {createdPatient.familyDoctor && (
                      <div className="flex items-center gap-3 pt-2">
                         <Badge className="bg-blue-50 text-blue-600 border-none px-4 py-1.5 rounded-lg font-black text-[10px] uppercase tracking-widest">Family Doctor</Badge>
                         <p className="text-[11px] font-bold text-gray-400">Assigned to {[createdPatient.familyDoctor.firstName, createdPatient.familyDoctor.lastName].filter(Boolean).join(" ")}</p>
                      </div>
                      )}
                   </div>
                </div>
                <Badge className="bg-green-50 text-green-600 border-none px-4 py-1.5 rounded-lg font-black text-[10px] uppercase tracking-widest absolute top-8 right-8">Active</Badge>
             </div>
             ) : (
             <div className="bg-white border border-border/40 rounded-[32px] p-8 flex items-center gap-6 shadow-sm">
                <div className="h-16 w-16 rounded-3xl bg-blue-50 flex items-center justify-center text-blue-500 shrink-0">
                   <User className="w-8 h-8" />
                </div>
                <div className="space-y-2">
                   <h3 className="text-[18px] font-black text-gray-900 tracking-tight">Patient added successfully</h3>
                   <p className="text-[13px] font-bold text-gray-600">The new patient has been added to the system. You can find them in the patient list below.</p>
                </div>
             </div>
             )}

             <div className="space-y-6">
                <h4 className="text-[11px] font-black text-gray-400 uppercase tracking-widest leading-none">What would you like to do next?</h4>
                <div className="grid grid-cols-2 gap-4">
                   <ActionCard 
                     icon={Calendar} 
                     color="blue" 
                     title="Schedule Appointment" 
                     desc="Book the first consultation"
                   />
                   <ActionCard 
                     icon={FileText} 
                     color="purple" 
                     title="Add Medical Records" 
                     desc="Upload patient documents"
                   />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <ActionCard 
                     icon={Pill} 
                     color="orange" 
                     title="Create Prescription" 
                     desc="Write a new prescription"
                   />
                </div>
             </div>
          </div>

          <DialogFooter className="p-8 bg-gray-50/50 flex flex-col sm:flex-row sm:justify-between items-center gap-4 shrink-0 border-t border-gray-50">
             <Button 
               variant="ghost" 
               onClick={() => setIsSuccessModalOpen(false)}
               className="text-[13px] font-black text-gray-400 hover:text-gray-600 order-2 sm:order-1"
             >
                I'll do that later
             </Button>
             <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto order-1 sm:order-2">
                <Button 
                  variant="outline" 
                  onClick={() => setIsSuccessModalOpen(false)}
                  className="h-12 px-8 rounded-xl font-black text-[13px] border-gray-200 hover:bg-gray-100 bg-white w-full sm:w-auto"
                >
                  View patient profile
                </Button>
                <Button 
                  onClick={() => {
                    setIsSuccessModalOpen(false)
                    setTimeout(() => {
                      setCurrentStep(1)
                      setIsModalOpen(true)
                    }, 300)
                  }}
                  className="h-12 px-8 bg-[#22C55E] hover:bg-green-600 text-white font-black rounded-xl text-[13px] shadow-lg shadow-green-100 w-full sm:w-auto whitespace-nowrap"
                >
                  Add Another Patient
                </Button>
             </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function PatientStatCard({ label, value, icon: Icon, color }: { label: string, value: string, icon: any, color: "blue" | "green" | "purple" | "red" }) {
  const colors = {
    blue: "text-blue-500",
    green: "text-green-500",
    purple: "text-purple-500",
    red: "text-red-500"
  }
  
  return (
    <Card className="border border-gray-100 shadow-none rounded-2xl bg-white overflow-hidden">
       <CardContent className="p-4 flex items-center justify-between">
          <div className="space-y-1">
             <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{label}</p>
             <p className="text-[20px] font-black text-gray-900 tracking-tight leading-none">{value}</p>
          </div>
          <Icon className={cn("w-5 h-5 opacity-40", colors[color])} />
       </CardContent>
    </Card>
  )
}

function PatientListItem({ 
  id, name, patientId, age, gender, phone, lastVisit, 
  doctorType, familyMembers, assignedDate, nextAppointment, status 
}: { 
  id: string, name: string, patientId: string, age: string, gender: string, phone: string, 
  lastVisit: string, doctorType: "Family Doctor" | "Personal Doctor", 
  familyMembers?: number, assignedDate: string, nextAppointment?: string, status: string 
}) {
  return (
    <Link href={`/patients/${id}`}>
      <div className="bg-white border border-gray-100 rounded-[32px] p-8 flex items-center justify-between hover:border-green-200 transition-all cursor-pointer group shadow-sm relative overflow-hidden">
        <div className="flex items-center gap-6">
          <div className="h-16 w-16 rounded-3xl bg-blue-50 flex items-center justify-center text-blue-500 group-hover:scale-105 transition-transform">
             <User className="w-8 h-8" />
          </div>
          <div className="space-y-2">
             <div className="flex items-center gap-3">
                <h3 className="text-[18px] font-black text-gray-900 tracking-tight">{name}</h3>
                <Badge className={cn(
                  "border-none px-3 py-1 rounded-lg font-black text-[9px] uppercase tracking-widest",
                  doctorType === "Family Doctor" ? "bg-blue-50 text-blue-500" : "bg-purple-50 text-purple-500"
                )}>
                  {doctorType}
                </Badge>
                {familyMembers && (
                  <Badge className="bg-green-50 text-green-500 border-none px-3 py-1 rounded-lg font-black text-[9px] uppercase tracking-widest flex items-center gap-1.5">
                    <Users className="w-3 h-3" />
                    {familyMembers} Family Members
                  </Badge>
                )}
             </div>
             <div className="flex items-center gap-3">
                <span className="text-[12px] font-black text-gray-400 uppercase tracking-tight">{patientId} • {age} • {gender}</span>
             </div>
             <div className="flex items-center gap-6">
                <div className="flex items-center gap-2 text-gray-400 font-bold text-[12px]">
                   <Phone className="w-3.5 h-3.5" />
                   <span>{phone}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-400 font-bold text-[12px]">
                   <span className="text-[10px] font-black uppercase text-gray-300">Assigned:</span>
                   <span className="text-gray-900">{assignedDate}</span>
                </div>
             </div>
          </div>
        </div>

        <div className="flex items-center gap-10">
           <div className="text-right space-y-6">
              <div>
                 <p className="text-[11px] font-black text-gray-400 uppercase tracking-widest mb-1">Last Visit</p>
                 <p className="text-[14px] font-black text-gray-900 tracking-tight leading-none">{lastVisit}</p>
              </div>
              {nextAppointment && (
                <div>
                   <p className="text-[11px] font-black text-gray-400 uppercase tracking-widest mb-1">Next Appointment</p>
                   <p className="text-[12px] font-black text-gray-900 tracking-tight leading-none">{nextAppointment}</p>
                   <Badge className="bg-green-50 text-green-600 border-none px-3 py-1 rounded-lg font-black text-[8px] uppercase tracking-widest mt-2">
                      {status}
                   </Badge>
                </div>
              )}
           </div>
           <div className="w-12 h-12 rounded-2xl bg-gray-50 flex items-center justify-center text-gray-400 group-hover:bg-green-50 group-hover:text-green-500 transition-all">
              <ChevronRight className="w-6 h-6" />
           </div>
        </div>
      </div>
    </Link>
  )
}

function ActionCard({ icon: Icon, color, title, desc }: { icon: any, color: "blue" | "purple" | "orange", title: string, desc: string }) {
  const colors = {
    blue: "bg-blue-50 text-blue-500",
    purple: "bg-purple-50 text-purple-500",
    orange: "bg-orange-50 text-orange-500"
  }

  return (
    <div className="p-6 bg-white border border-gray-100 rounded-[28px] flex items-center gap-4 transition-all hover:border-primary/20 hover:shadow-sm cursor-pointer group">
       <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform", colors[color])}>
          <Icon className="w-6 h-6" />
       </div>
       <div>
          <p className="text-[14px] font-black text-gray-900 tracking-tight leading-none">{title}</p>
          <p className="text-[11px] text-gray-400 font-bold mt-1.5">{desc}</p>
       </div>
    </div>
  )
}
