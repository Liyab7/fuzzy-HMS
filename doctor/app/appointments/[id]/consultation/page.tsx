"use client"

import * as React from "react"
import { useParams } from "next/navigation"
import {
  ChevronLeft, Calendar, Clock, MapPin, CheckCircle2, MoreVertical, Pill,
  Activity, AlertCircle, User, History, Upload, Printer, Plus, X,
  Stethoscope, Microscope, FileText, Mail, Phone
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"
import Link from "next/link"
import { api } from "@/lib/api"

interface AptData {
  _id?: string
  patient?: { _id?: string; firstName?: string; lastName?: string; email?: string; phone?: string }
  doctor?: { firstName?: string; lastName?: string }
  appointmentDate?: string
  appointmentTime?: string
  duration?: number
  type?: string
  status?: string
  reason?: string
}

interface PatientData {
  user?: { firstName?: string; lastName?: string; email?: string; phone?: string }
  firstName?: string
  lastName?: string
  dateOfBirth?: string
  gender?: string
  bloodGroup?: string
  allergies?: string[]
  vitalSigns?: { bloodPressure?: { systolic?: number; diastolic?: number }; heartRate?: number; temperature?: number; weight?: number }[]
}

interface MedItem { name?: string; dosage?: string; frequency?: string }

function getAge(dob?: string) {
  if (!dob) return "—"
  return `${Math.floor((Date.now() - new Date(dob).getTime()) / (365.25 * 24 * 60 * 60 * 1000))} years`
}

export default function ConsultationPage() {
  const params = useParams()
  const id = params?.id as string | undefined
  const [activeTab, setActiveTab] = React.useState("examination")
  const [isEndModalOpen, setIsEndModalOpen] = React.useState(false)
  const [completionOption, setCompletionOption] = React.useState("complete")
  const [appointment, setAppointment] = React.useState<AptData | null>(null)
  const [patient, setPatient] = React.useState<PatientData | null>(null)
  const [prescriptions, setPrescriptions] = React.useState<MedItem[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    if (!id) {
      setLoading(false)
      return
    }
    setLoading(true)
    api
      .get<AptData>(`/appointments/${id}`)
      .then((r) => r.data)
      .then((apt) => {
        setAppointment(apt || null)
        const patientId = apt?.patient?._id
        if (patientId) {
          return Promise.all([
            api.get<PatientData>(`/patients/${patientId}`).then((x) => x.data),
            api.get<{ medications?: MedItem[] }[]>(`/prescriptions/patient/${patientId}`).then((x) => {
              const arr = Array.isArray(x.data) ? x.data : []
              return arr.flatMap((p: { medications?: MedItem[] }) => p.medications || [])
            }),
          ]).then(([p, meds]) => {
            setPatient(p || null)
            setPrescriptions(meds || [])
          })
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [id])

  const pt = appointment?.patient
  const displayName = pt ? [pt.firstName, pt.lastName].filter(Boolean).join(" ") : "Patient"
  const initials = displayName ? displayName.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase() : "?"
  const latestVitals = patient?.vitalSigns?.[(patient.vitalSigns?.length || 1) - 1]
  const bp = latestVitals?.bloodPressure
  const bpStr = bp?.systolic != null && bp?.diastolic != null ? `${bp.systolic}/${bp.diastolic}` : "—"

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC]">
        <p className="text-[14px] font-bold text-gray-500">Loading consultation…</p>
      </div>
    )
  }

  if (!appointment) {
    return (
      <div className="flex min-h-screen flex-col bg-[#F8FAFC] p-8">
        <Link href="/appointments">
          <Button variant="ghost" size="icon" className="rounded-full hover:bg-gray-100">
            <ChevronLeft className="h-5 w-5" />
          </Button>
        </Link>
        <p className="mt-4 text-[15px] font-bold text-gray-500">Appointment not found.</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#F8FAFC]">
      {/* Dynamic Green Header */}
      <div className="bg-[#22C55E] px-8 py-4 flex items-center justify-between text-white sticky top-0 z-20">
        <div className="flex items-center gap-4">
          <div className="w-2.5 h-2.5 rounded-full bg-white animate-pulse" />
          <div className="flex flex-col">
            <h1 className="text-[15px] font-black">Consultation in Progress</h1>
            <p className="text-[11px] font-bold opacity-90 uppercase tracking-tight">{displayName} • {appointment.type || "In-Person"} • #APT-{String(appointment._id || "").slice(-8).toUpperCase()}</p>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 bg-black/10 px-4 py-2 rounded-xl">
            <Clock className="w-4 h-4" />
            <span className="text-[16px] font-black">15:45</span>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" className="bg-white hover:bg-gray-50 text-gray-600 font-bold h-10 px-6 rounded-xl border-none">Pause</Button>
            <Button 
              onClick={() => setIsEndModalOpen(true)}
              className="bg-[#3B82F6] hover:bg-blue-600 text-white font-bold h-10 px-8 rounded-xl border-none shadow-lg shadow-blue-900/20"
            >
              End Consultation
            </Button>
          </div>
        </div>
      </div>

      <div className="p-8 max-w-[1600px] mx-auto w-full grid grid-cols-1 lg:grid-cols-4 gap-12">
        <div className="lg:col-span-3 space-y-8">
          {/* Action Tools */}
          <div className="flex items-center gap-4">
            <Button variant="outline" className="bg-[#EFF6FF] text-[#1E40AF] border-[#BFDBFE] rounded-xl px-6 h-11 font-bold gap-2">
              <History className="w-4 h-4" /> View History
            </Button>
            <Button variant="outline" className="bg-[#F5F3FF] text-[#5B21B6] border-[#DDD6FE] rounded-xl px-6 h-11 font-bold gap-2">
              <Upload className="w-4 h-4" /> Upload Files
            </Button>
            <Button variant="outline" className="bg-[#FFF7ED] text-[#9A3412] border-[#FED7AA] rounded-xl px-6 h-11 font-bold gap-2">
              <Printer className="w-4 h-4" /> Print Summary
            </Button>
          </div>

          {/* Core Tabs Section */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
            <TabsList className="bg-white p-1 rounded-2xl border border-border/40 w-full flex justify-start gap-2 shadow-sm h-auto">
              {[
                { value: "examination", icon: Stethoscope, label: "Examination" },
                { value: "prescription", icon: Pill, label: "Prescription" },
                { value: "lab", icon: Microscope, label: "Lab Tests" },
                { value: "notes", icon: FileText, label: "Notes" },
              ].map((tab) => (
                <TabsTrigger 
                  key={tab.value}
                  value={tab.value} 
                  className="rounded-xl px-10 py-3 font-bold text-[13px] gap-2 data-[state=active]:bg-[#F0FDF4] data-[state=active]:text-[#166534] transition-all border-none shadow-none"
                >
                  <tab.icon className="w-4 h-4" /> {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>


            <TabsContent value="examination" className="space-y-8 outline-none">
              {/* Vital Signs Grid */}
              <div className="bg-white border border-border/40 rounded-3xl p-8 space-y-6">
                <div className="flex items-center gap-2">
                  <Activity className="w-5 h-5 text-gray-400" />
                  <h3 className="text-[14px] font-black text-gray-800 uppercase tracking-widest">Vital Signs</h3>
                </div>
                <div className="grid grid-cols-3 gap-6">
                  <VitalInput label="Blood Pressure" unit="mmHg" value={bpStr || "—"} color="bg-red-50" textColor="text-red-500" />
                  <VitalInput label="Heart Rate" unit="bpm" value={latestVitals?.heartRate != null ? String(latestVitals.heartRate) : "—"} color="bg-purple-50" textColor="text-purple-500" />
                  <VitalInput label="Temperature" unit="C" value={latestVitals?.temperature != null ? String(latestVitals.temperature) : "—"} color="bg-orange-50" textColor="text-orange-500" />
                  <VitalInput label="Weight" unit="kg" value={latestVitals?.weight != null ? String(latestVitals.weight) : "—"} color="bg-blue-50" textColor="text-blue-500" />
                  <VitalInput label="Height" unit="cm" value="" color="bg-indigo-50" textColor="text-indigo-500" />
                  <VitalInput label="Saturation" unit="%" value="" color="bg-sky-50" textColor="text-sky-500" />
                </div>
              </div>

              {/* Examination Findings */}
              <div className="space-y-4">
                <h3 className="text-[13px] font-black text-gray-500 uppercase tracking-widest">Physical Examination Findings</h3>
                <Textarea 
                  placeholder="Document your examination findings here..." 
                  className="min-h-[150px] bg-white border border-border/40 rounded-2xl p-6 text-[14px] focus-visible:ring-primary/20 shadow-sm"
                />
              </div>

              {/* Diagnosis */}
              <div className="space-y-4">
                <h3 className="text-[13px] font-black text-gray-500 uppercase tracking-widest">Diagnosis</h3>
                <Input 
                  placeholder="Enter diagnosis ICD codes..." 
                  className="h-14 bg-white border border-border/40 rounded-2xl px-6 text-[14px] shadow-sm"
                />
              </div>
            </TabsContent>

            <TabsContent value="prescription" className="space-y-8 outline-none">
               <div className="flex items-center justify-between">
                  <h3 className="text-[14px] font-black text-gray-800 uppercase tracking-widest">Prescriptions</h3>
                  <Button className="bg-[#22C55E] hover:bg-green-600 rounded-xl font-bold h-10 px-6 gap-2">
                    <Plus className="w-4 h-4" /> Add Medication
                  </Button>
               </div>

               {/* Medication Form Mockup */}
               <div className="bg-[#F0FDF4]/50 border border-[#BBF7D0] rounded-3xl p-8 space-y-6">
                  <div className="grid grid-cols-2 gap-6">
                     <div className="space-y-2">
                        <Label className="text-[11px] font-black text-gray-400 uppercase tracking-tight">Medication Name *</Label>
                        <Input placeholder="e.g. Amoxicillin 500mg" className="bg-white border-gray-200 h-11 rounded-lg" />
                     </div>
                     <div className="space-y-2">
                        <Label className="text-[11px] font-black text-gray-400 uppercase tracking-tight">Dosage *</Label>
                        <Input placeholder="e.g. 1 tablet daily" className="bg-white border-gray-200 h-11 rounded-lg" />
                     </div>
                     <div className="space-y-2">
                        <Label className="text-[11px] font-black text-gray-400 uppercase tracking-tight">Quantity *</Label>
                        <Input placeholder="e.g. 30 tablets" className="bg-white border-gray-200 h-11 rounded-lg" />
                     </div>
                     <div className="space-y-2">
                        <Label className="text-[11px] font-black text-gray-400 uppercase tracking-tight">Duration *</Label>
                        <Input placeholder="e.g. 7 days" className="bg-white border-gray-200 h-11 rounded-lg" />
                     </div>
                     <div className="space-y-2">
                        <Label className="text-[11px] font-black text-gray-400 uppercase tracking-tight">Refills *</Label>
                        <Input placeholder="e.g. 3" className="bg-white border-gray-200 h-11 rounded-lg" />
                     </div>
                     <div className="space-y-2">
                        <Label className="text-[11px] font-black text-gray-400 uppercase tracking-tight">Diagnosis *</Label>
                        <Input placeholder="e.g. Hypertension" className="bg-white border-gray-200 h-11 rounded-lg" />
                     </div>
                  </div>
                  <div className="space-y-2">
                     <Label className="text-[11px] font-black text-gray-400 uppercase tracking-tight">Instructions *</Label>
                     <Textarea placeholder="e.g. Take after meals" className="bg-white border-gray-200 min-h-[100px] rounded-lg" />
                  </div>
                  <div className="flex gap-3">
                     <Button className="bg-[#22C55E] hover:bg-green-600 rounded-lg font-bold px-8">Add</Button>
                     <Button variant="outline" className="rounded-lg font-bold px-8 text-gray-400 border-gray-200">Cancel</Button>
                  </div>
               </div>

               {/* Prescription List */}
               {prescriptions.length === 0 && (
                 <p className="text-[13px] text-gray-500 py-4">No medications on record for this patient</p>
               )}
               {prescriptions.slice(0, 6).map((m, i) => (
                 <div key={i} className="p-5 bg-white border border-border/40 rounded-2xl flex items-center justify-between group">
                   <div className="space-y-0.5">
                     <p className="text-[14px] font-black text-gray-800">{m.name || "—"}</p>
                     <p className="text-[11px] text-gray-400 font-bold uppercase tracking-tight">{[m.dosage, m.frequency].filter(Boolean).join(" • ")}</p>
                   </div>
                   <Button variant="ghost" size="icon" className="text-red-400 hover:text-red-600 hover:bg-red-50">
                     <X className="w-5 h-5" />
                   </Button>
                 </div>
               ))}
            </TabsContent>

            <TabsContent value="lab" className="space-y-6 outline-none">
              <div className="bg-white border border-border/40 rounded-3xl p-8 space-y-8 shadow-sm">
                <h3 className="text-[14px] font-black text-gray-800 uppercase tracking-widest">Order Lab Test</h3>
                <div className="grid grid-cols-2 gap-x-12 gap-y-6">
                  {[
                    "Complete Blood Count (CBC)", "Lipid Profile",
                    "Liver Function Test", "Kidney Function Test",
                    "Thyroid Profile", "Urine Analysis",
                    "Electrolytes", "Random Blood Sugar"
                  ].map((test, i) => (
                    <div key={i} className="flex items-center gap-4 space-y-0 group cursor-pointer">
                      <Checkbox id={`test-${i}`} className="w-5 h-5 rounded-md border-gray-300 data-[state=checked]:bg-[#22C55E] data-[state=checked]:border-[#22C55E]" />
                      <Label htmlFor={`test-${i}`} className="text-[14px] font-black text-gray-900 cursor-pointer group-hover:text-primary transition-colors">{test}</Label>
                    </div>
                  ))}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="notes" className="space-y-8 outline-none">
              <div className="space-y-8">
                <div className="space-y-4">
                  <h3 className="text-[13px] font-black text-gray-500 uppercase tracking-widest text-center lg:text-left">Treatment Plan</h3>
                  <Textarea 
                    placeholder="Outline the treatment plan" 
                    className="min-h-[180px] bg-white border border-border/40 rounded-2xl p-8 text-[14px] focus-visible:ring-primary/20 shadow-sm leading-relaxed"
                  />
                </div>
                <div className="space-y-4">
                  <h3 className="text-[13px] font-black text-gray-500 uppercase tracking-widest text-center lg:text-left">Additional Notes</h3>
                  <Textarea 
                    placeholder="Any additional observations or instructions" 
                    className="min-h-[180px] bg-white border border-border/40 rounded-2xl p-8 text-[14px] focus-visible:ring-primary/20 shadow-sm leading-relaxed"
                  />
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Dynamic Sidebar */}
        <div className="space-y-10">
          {/* Detailed Patient Info */}
          <div className="flex flex-col items-center gap-6 p-8 bg-white border border-border/40 rounded-3xl shadow-sm">
             <Avatar className="w-24 h-24 ring-8 ring-[#F8FAFC]">
                <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(displayName)}`} />
                <AvatarFallback>{initials}</AvatarFallback>
             </Avatar>
             <div className="text-center space-y-1">
                <h3 className="text-[18px] font-black text-gray-900">{displayName}</h3>
                <p className="text-[12px] text-gray-400 font-bold uppercase">{getAge(patient?.dateOfBirth)} • {patient?.gender || "—"} • {patient?.bloodGroup || "—"}</p>
             </div>
             <div className="w-full flex flex-col gap-3 pt-6 border-t border-gray-50">
                {(pt?.email || patient?.user?.email) && <SidebarInfoItem icon={Mail} value={pt?.email || patient?.user?.email || ""} />}
                {(pt?.phone || patient?.user?.phone) && <SidebarInfoItem icon={Phone} value={pt?.phone || patient?.user?.phone || ""} />}
             </div>
          </div>

          {/* medication sidebar items */}
          <div className="space-y-4">
             <div className="flex items-center justify-between">
                <h3 className="text-[12px] font-bold text-gray-400 uppercase tracking-widest">Current Medication</h3>
                <Plus className="w-4 h-4 text-gray-400 cursor-pointer hover:text-primary transition-colors" />
             </div>
             <div className="space-y-3">
                {prescriptions.length === 0 && <p className="text-[12px] text-gray-500">None recorded</p>}
                {prescriptions.slice(0, 4).map((m, i) => (
                  <MedItem key={i} name={m.name || "—"} dosage={`${m.dosage || ""}${m.frequency ? ` - ${m.frequency}` : ""}`} />
                ))}
             </div>
          </div>

          {/* allergies sidebar item */}
          <div className="space-y-4">
             <div className="flex items-center justify-between">
                <h3 className="text-[12px] font-bold text-red-400 uppercase tracking-widest">Allergies</h3>
                <Plus className="w-4 h-4 text-red-400 cursor-pointer hover:text-red-600 transition-colors" />
             </div>
             {(patient?.allergies || []).length === 0 && <p className="text-[12px] text-gray-500">None recorded</p>}
             {(patient?.allergies || []).map((a, i) => (
               <div key={i} className="p-5 bg-red-50/50 border border-red-100 rounded-3xl space-y-1">
                 <p className="text-[13px] font-black text-red-900">{a}</p>
               </div>
             ))}
          </div>
        </div>
      </div>

      <Dialog open={isEndModalOpen} onOpenChange={setIsEndModalOpen}>
        <DialogContent className="max-w-2xl p-0 overflow-hidden border-none rounded-3xl shadow-2xl max-h-[90vh] flex flex-col">
          <DialogHeader className="bg-[#F97316] p-6 text-white relative shrink-0">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div className="space-y-0.5">
                <DialogTitle className="text-lg font-black text-white">End Consultation</DialogTitle>
                <p className="text-[12px] font-bold opacity-90">Please review before ending</p>
              </div>
            </div>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-white custom-scrollbar">
            {/* Patient & Duration */}
            <div className="bg-[#F8FAFC] p-4 rounded-2xl flex items-center justify-between border border-border/10">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                  <User className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">Patient</p>
                  <p className="text-[13px] font-black text-gray-900">{displayName}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">Duration</p>
                <p className="text-[13px] font-black text-gray-900">28 minutes</p>
              </div>
            </div>

            {/* Progress */}
            <div className="space-y-3">
              <div className="flex justify-between items-end">
                <p className="text-[11px] font-bold text-gray-500 uppercase tracking-widest">Consultation Progress</p>
                <p className="text-[11px] font-black text-gray-900">90% Completed</p>
              </div>
              <Progress value={90} className="h-1.5 bg-gray-100" />
            </div>

            {/* Checklist */}
            <div className="grid grid-cols-2 gap-2">
              <StatusRow label="Vitals" status="Done" isDone={true} />
              <StatusRow label="Examination" status="Done" isDone={true} />
              <StatusRow label="Diagnosis" status="Done" isDone={true} />
              <StatusRow label="Prescriptions" status="Done" isDone={true} />
              <StatusRow label="Lab Tests" status="Done" isDone={true} />
              <StatusRow label="Notes" status="Pending" isDone={false} />
            </div>

            {/* Options */}
            <div className="space-y-3">
              <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Ending Options</p>
              <div className="space-y-2">
                <OptionCard 
                  isActive={completionOption === "complete"}
                  onClick={() => setCompletionOption("complete")}
                  icon={CheckCircle2}
                  color="text-green-500"
                  bgColor="bg-green-50"
                  borderColor="border-green-200"
                  title="Complete Consultation"
                  description="Close and send summary."
                />
                <OptionCard 
                  isActive={completionOption === "incomplete"}
                  onClick={() => setCompletionOption("incomplete")}
                  icon={Clock}
                  color="text-blue-500"
                  bgColor="bg-blue-50"
                  borderColor="border-blue-200"
                  title="Save as Incomplete"
                  description="Save progress and return later."
                />
                <OptionCard 
                  isActive={completionOption === "cancel"}
                  onClick={() => setCompletionOption("cancel")}
                  icon={X}
                  color="text-red-500"
                  bgColor="bg-red-50"
                  borderColor="border-red-200"
                  title="Cancel Consultation"
                  description="Patient didn't show up."
                />
              </div>
            </div>
          </div>

          <div className="p-6 bg-white border-t border-gray-50 shrink-0">
            <Link href={`/appointments/${id}/consultation/summary`} className="block">
              <Button className="w-full h-12 bg-[#22C55E] hover:bg-green-600 text-white font-black rounded-xl text-[14px] shadow-lg shadow-green-100 transition-all active:scale-[0.98]">
                Complete & Review Summary
              </Button>
            </Link>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function StatusRow({ label, status, isDone }: { label: string, status: string, isDone: boolean }) {
  return (
    <div className={cn(
      "flex items-center justify-between p-4 rounded-xl border transition-colors",
      isDone ? "bg-green-50 border-green-100" : "bg-red-50 border-red-100"
    )}>
      <div className="flex items-center gap-3">
        {isDone ? <CheckCircle2 className="w-4 h-4 text-green-500" /> : <AlertCircle className="w-4 h-4 text-red-500" />}
        <span className={cn("text-[13px] font-bold", isDone ? "text-green-800" : "text-red-800")}>{label}</span>
      </div>
      <span className={cn("text-[11px] font-black uppercase tracking-tight", isDone ? "text-green-600" : "text-red-600")}>{status}</span>
    </div>
  )
}

function OptionCard({ isActive, onClick, icon: Icon, color, bgColor, borderColor, title, description }: any) {
  return (
    <div 
      onClick={onClick}
      className={cn(
        "flex items-center gap-4 p-5 rounded-2xl border-2 transition-all cursor-pointer",
        isActive ? cn(borderColor, bgColor) : "border-gray-100 bg-white hover:border-gray-200"
      )}
    >
      <div className={cn("w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all", isActive ? cn("border-transparent bg-white shadow-sm") : "border-gray-200")}>
        {isActive && <div className={cn("w-2.5 h-2.5 rounded-full", color.replace('text-', 'bg-'))} />}
      </div>
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <Icon className={cn("w-4 h-4", color)} />
          <p className="text-[14px] font-black text-gray-900">{title}</p>
        </div>
        <p className="text-[11px] text-gray-500 font-medium leading-relaxed mt-0.5">{description}</p>
      </div>
    </div>
  )
}

function VitalInput({ label, unit, value, color, textColor }: { label: string, unit: string, value: string, color: string, textColor: string }) {
  return (
    <div className={cn("p-6 rounded-3xl space-y-4 border border-border/10 transition-all hover:shadow-md cursor-text", color)}>
      <Label className={cn("text-[11px] font-black uppercase tracking-widest", textColor)}>{label}</Label>
      <div className="relative">
        <Input 
          defaultValue={value}
          placeholder="value" 
          className="h-12 bg-white/60 border-none shadow-none focus-visible:ring-1 focus-visible:ring-white pr-16 text-[15px] font-black text-gray-900" 
        />
        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[12px] font-bold text-gray-400">{unit}</span>
      </div>
    </div>
  )
}

function MedItem({ name, dosage }: { name: string, dosage: string }) {
  return (
    <div className="p-5 bg-[#EFF6FF] border border-[#DBEAFE] rounded-3xl flex flex-col gap-0.5 transition-all hover:border-blue-300 group cursor-pointer shadow-sm">
      <p className="text-[13px] font-black text-gray-800 group-hover:text-blue-900">{name}</p>
      <p className="text-[11px] text-[#3B82F6] font-bold">{dosage}</p>
    </div>
  )
}

function SidebarInfoItem({ icon: Icon, value }: { icon: any, value: string }) {
  return (
    <div className="flex items-center gap-3 group">
      <div className="w-8 h-8 rounded-xl bg-gray-50 flex items-center justify-center group-hover:bg-gray-100 transition-colors">
        <Icon className="w-4 h-4 text-gray-400 group-hover:text-gray-600" />
      </div>
      <span className="text-[13px] font-bold text-gray-500 group-hover:text-gray-900 transition-colors truncate">{value}</span>
    </div>
  )
}
