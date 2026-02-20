"use client"

import * as React from "react"
import { useParams } from "next/navigation"
import { api, getMe } from "@/lib/api"
import { 
  ChevronLeft, User, Users, Calendar, Clock, Phone, Mail, 
  Activity, AlertCircle, Pill, FileText, CheckCircle2, 
  X, UserPlus, Info, Check, ArrowRight
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { cn } from "@/lib/utils"
import Link from "next/link"

interface TaskData {
  _id?: string
  title?: string
  description?: string
  status?: string
  dueDate?: string
  createdAt?: string
  relatedPatient?: { _id?: string; firstName?: string; lastName?: string; email?: string; phone?: string } | string
}

interface PatientData {
  user?: { firstName?: string; lastName?: string; email?: string; phone?: string }
  firstName?: string
  lastName?: string
  dateOfBirth?: string
  gender?: string
  bloodGroup?: string
  allergies?: string[]
  medicalHistory?: { condition?: string; status?: string }[]
}

function formatRelative(d?: string) {
  if (!d) return "—"
  const diff = Math.round((Date.now() - new Date(d).getTime()) / 60000)
  if (diff < 60) return `${diff} mins ago`
  if (diff < 1440) return `${Math.floor(diff / 60)}h ago`
  return `${Math.floor(diff / 1440)} days ago`
}

function getAge(dob?: string) {
  if (!dob) return "—"
  return `${Math.floor((Date.now() - new Date(dob).getTime()) / (365.25 * 24 * 60 * 60 * 1000))} years`
}

export default function FamilyDoctorRequestPage() {
  const params = useParams()
  const id = params?.id as string | undefined
  const [task, setTask] = React.useState<TaskData | null>(null)
  const [patient, setPatient] = React.useState<PatientData | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [isAcceptModalOpen, setIsAcceptModalOpen] = React.useState(false)
  const [isSuccessModalOpen, setIsSuccessModalOpen] = React.useState(false)
  const [isDeclineModalOpen, setIsDeclineModalOpen] = React.useState(false)
  const [isDeclineSuccessModalOpen, setIsDeclineSuccessModalOpen] = React.useState(false)
  const [acceptLoading, setAcceptLoading] = React.useState(false)
  const [declineLoading, setDeclineLoading] = React.useState(false)
  const [aptDate, setAptDate] = React.useState("")
  const [aptTime, setAptTime] = React.useState("09:00")

  React.useEffect(() => {
    if (!id) {
      setLoading(false)
      return
    }
    setLoading(true)
    api
      .get<TaskData>(`/tasks/${id}`)
      .then((r) => r.data)
      .then((t) => {
        setTask(t || null)
        const rp = t?.relatedPatient
        const userId = typeof rp === "object" && rp ? rp._id : typeof rp === "string" ? rp : null
        if (userId) {
          return api.get<PatientData>(`/patients/${userId}`).then((r) => setPatient(r.data || null))
        }
        setPatient(null)
      })
      .catch(() => setError("Request not found."))
      .finally(() => setLoading(false))
  }, [id])

  const rp = task?.relatedPatient
  const patientUser = typeof rp === "object" ? rp : null
  const displayName = patient
    ? (patient.user ? [patient.user.firstName, patient.user.lastName].filter(Boolean).join(" ") : [patient.firstName, patient.lastName].filter(Boolean).join(" "))
    : patientUser
      ? [patientUser.firstName, patientUser.lastName].filter(Boolean).join(" ")
      : "Patient"
  const initials = displayName ? displayName.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase() : "?"

  const handleAccept = () => setIsAcceptModalOpen(true)

  const handleDecline = () => setIsDeclineModalOpen(true)

  const handleConfirmDecline = async () => {
    if (!id) return
    setDeclineLoading(true)
    try {
      await api.put(`/tasks/${id}`, { status: "cancelled" })
      setIsDeclineModalOpen(false)
      setIsDeclineSuccessModalOpen(true)
    } catch {
      setDeclineLoading(false)
    }
  }

  const handleConfirmAssignment = async () => {
    if (!id) return
    setAcceptLoading(true)
    try {
      await api.put(`/tasks/${id}`, { status: "completed" })
      const rp = task?.relatedPatient
      const userId = typeof rp === "object" && rp ? rp._id : typeof rp === "string" ? rp : null
      const me = await getMe()
      const doctorId = me?._id
      if (userId && doctorId) {
        try {
          await api.post(`/patients/${userId}/assign-family-doctor`, { doctorId })
        } catch {
          /* assignment may fail if not allowed */
        }
        if (aptDate && aptTime) {
          try {
            await api.post("/appointments", {
              patientId: userId,
              doctorId,
              appointmentDate: aptDate,
              appointmentTime: aptTime,
              type: "consultation",
              reason: "Initial family doctor consultation",
            })
          } catch {
            /* optional */
          }
        }
      }
      setIsAcceptModalOpen(false)
      setIsSuccessModalOpen(true)
    } catch {
      setAcceptLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col min-h-screen bg-[#F8FAFC] items-center justify-center gap-4">
        <p className="text-[14px] font-bold text-gray-500">Loading request…</p>
      </div>
    )
  }

  if (error || !task) {
    return (
      <div className="flex flex-col min-h-screen bg-[#F8FAFC] p-8">
        <Link href="/"><Button variant="ghost" size="icon" className="rounded-full hover:bg-gray-100"><ChevronLeft className="w-5 h-5 text-gray-600" /></Button></Link>
        <p className="text-[15px] font-bold text-gray-500 mt-4">{error || "Request not found."}</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#F8FAFC]">
      {/* Top Header */}
      <div className="flex items-center justify-between px-8 py-5 bg-white border-b border-border/40 sticky top-0 z-20">
        <div className="flex items-center gap-4">
          <Link href="/">
            <Button variant="ghost" size="icon" className="rounded-full hover:bg-gray-100">
              <ChevronLeft className="w-5 h-5 text-gray-600" />
            </Button>
          </Link>
          <div className="flex flex-col">
            <h1 className="text-[16px] font-black text-gray-900 tracking-tight">Family Doctor Assignment Request</h1>
            <p className="text-[11px] font-bold text-gray-400 uppercase tracking-tight">{formatRelative(task.createdAt)} • {task.status || "Pending"}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button 
            variant="outline" 
            onClick={handleDecline}
            className="rounded-xl font-bold h-11 px-8 text-red-500 border-red-100 hover:bg-red-50 bg-red-50/20"
          >
            Decline
          </Button>
          <Button 
            onClick={handleAccept}
            className="bg-[#22C55E] hover:bg-green-600 text-white font-black h-11 px-10 rounded-xl border-none shadow-lg shadow-green-100"
          >
            Accept
          </Button>
        </div>
      </div>

      <main className="p-8 max-w-[1400px] mx-auto w-full grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-8">
          {/* Main Info Card */}
          <div className="bg-white border border-border/40 rounded-[32px] overflow-hidden shadow-sm">
             <div className="p-8 flex items-center justify-between border-b border-gray-50 bg-gray-50/30">
                <div className="flex items-center gap-5">
                   <Avatar className="h-16 w-16 ring-4 ring-white shadow-sm">
                      <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(displayName)}`} />
                      <AvatarFallback>{initials}</AvatarFallback>
                   </Avatar>
                   <div>
                      <h2 className="text-[20px] font-black text-gray-900">{displayName || task.title}</h2>
                      <p className="text-[12px] font-bold text-gray-400 uppercase tracking-tight">Ref: TSK-{String(task._id || "").slice(-8).toUpperCase()}</p>
                   </div>
                </div>
                <Badge className="bg-orange-50 text-orange-600 border-orange-100 px-5 py-2 rounded-xl font-black text-[11px] uppercase tracking-widest">{task.status || "Pending"}</Badge>
             </div>
             
             <div className="p-8 space-y-10">
                {/* Request Details Grid */}
                <div className="grid grid-cols-2 gap-8">
                   <div className="p-5 bg-white border border-gray-100 rounded-2xl space-y-1 shadow-sm">
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Request Type</p>
                      <p className="text-[15px] font-black text-gray-900">Family Doctor Assignment</p>
                   </div>
                   <div className="p-5 bg-white border border-gray-100 rounded-2xl space-y-1 shadow-sm">
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Due Date</p>
                      <p className="text-[15px] font-black text-gray-900">{task.dueDate ? new Date(task.dueDate).toLocaleDateString("en-GB") : "—"}</p>
                   </div>
                </div>

                {/* Family Members */}
                <div className="space-y-6">
                   <div className="flex items-center gap-2">
                      <Users className="w-5 h-5 text-gray-400" />
                      <h3 className="text-[13px] font-black text-gray-500 uppercase tracking-widest">Family Members</h3>
                   </div>
                   <div className="flex flex-col gap-3">
                      <FamilyMemberCard name={displayName} role="Primary" relation="Patient" age={getAge(patient?.dateOfBirth)} active />
                   </div>
                </div>

                {/* Medical History */}
                <div className="space-y-8 pt-6">
                   <h3 className="text-[13px] font-black text-gray-500 uppercase tracking-widest border-l-4 border-primary pl-4">Primary Patient Medical History</h3>
                   
                   <div className="grid grid-cols-1 gap-8">
                      <div className="space-y-3">
                         <p className="text-[11px] font-black text-gray-400 uppercase tracking-tight">Diagnosed Conditions</p>
                         <div className="flex flex-wrap gap-2">
                           {(patient?.medicalHistory || []).length === 0 && <p className="text-[13px] text-gray-500">None recorded</p>}
                           {(patient?.medicalHistory || []).map((m, i) => (
                             <Badge key={i} className="bg-blue-50 text-blue-600 border-blue-100 font-bold px-4 py-1.5 rounded-lg">{m.condition}</Badge>
                           ))}
                         </div>
                      </div>

                      <div className="space-y-3">
                         <p className="text-[11px] font-black text-gray-400 uppercase tracking-tight">Allergies</p>
                         <p className="text-[14px] font-black text-red-500">{(patient?.allergies || []).length === 0 ? "None recorded" : (patient?.allergies || []).join(", ")}</p>
                      </div>
                   </div>
                </div>
             </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-8">
           {/* Primary Contact */}
           <div className="space-y-4">
              <h3 className="text-[12px] font-black text-gray-400 uppercase tracking-widest">Primary Contact</h3>
              <div className="bg-white border border-border/40 p-6 rounded-[32px] space-y-6 shadow-sm">
                 <div className="flex items-center gap-4">
                    <Avatar className="h-12 w-12">
                       <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(displayName)}`} />
                       <AvatarFallback>{initials}</AvatarFallback>
                    </Avatar>
                    <div>
                       <p className="text-[15px] font-black text-gray-900 uppercase tracking-tight">{displayName}</p>
                       <p className="text-[11px] text-gray-400 font-bold uppercase tracking-tight">{getAge(patient?.dateOfBirth)} • {patient?.gender || "—"} • {patient?.bloodGroup || "—"}</p>
                    </div>
                 </div>
                 <div className="space-y-4 pt-4 border-t border-gray-50">
                    {(patientUser?.email || patient?.user?.email) && (
                    <div className="flex items-center gap-3">
                       <Mail className="w-4 h-4 text-gray-400" />
                       <span className="text-[13px] font-bold text-gray-600">{patientUser?.email || patient?.user?.email}</span>
                    </div>
                    )}
                    {(patientUser?.phone || patient?.user?.phone) && (
                    <div className="flex items-center gap-3">
                       <Phone className="w-4 h-4 text-gray-400" />
                       <span className="text-[13px] font-bold text-gray-600">{patientUser?.phone || patient?.user?.phone}</span>
                    </div>
                    )}
                 </div>
              </div>
           </div>

           {/* Review Process */}
           <div className="space-y-4">
              <h3 className="text-[12px] font-black text-gray-400 uppercase tracking-widest">Review Process</h3>
              <div className="space-y-4 relative">
                 <div className="absolute left-4.5 top-0 bottom-0 w-px bg-gray-100 ml-[18px]" />
                 <ReviewStep label="Request Submitted" time="Today 8:00 AM" isDone />
                 <ReviewStep label="Admin Review" time="Today 9:15 AM" isDone />
                 <ReviewStep label="Doctor Approval" time="Awaiting Response" isActive isLast />
              </div>
           </div>

           {/* Patient Capacity */}
           <div className="bg-blue-50/50 border border-blue-100 p-6 rounded-[32px] space-y-3">
              <h4 className="text-[14px] font-black text-blue-900 tracking-tight">Patient Capacity</h4>
              <p className="text-[12px] text-blue-600 font-medium leading-relaxed">
                 This assignment will add <span className="font-bold underline">+4 patients</span> to your list. Consider your current caseload before accepting.
              </p>
           </div>

           {/* Quick Actions */}
           <div className="space-y-4">
              <h3 className="text-[12px] font-black text-gray-400 uppercase tracking-widest">Quick Actions</h3>
              <div className="flex flex-col gap-2">
                 <Link href={id ? `/requests/family-doctor/${id}/records` : "/requests/family-doctor"} className="w-full">
                    <Button variant="ghost" className="w-full justify-start text-[13px] font-bold text-gray-600 hover:text-primary h-11 px-4 rounded-xl gap-3">
                       <FileText className="w-4 h-4" /> View Full Medical Records
                    </Button>
                 </Link>
                 <Button variant="ghost" className="justify-start text-[13px] font-bold text-gray-600 hover:text-primary h-11 px-4 rounded-xl gap-3">
                    <Users className="w-4 h-4" /> Contact Admin Team
                 </Button>
              </div>
           </div>
        </div>
      </main>

      <Dialog open={isAcceptModalOpen} onOpenChange={setIsAcceptModalOpen}>
        <DialogContent showCloseButton={false} className="max-w-2xl p-0 overflow-hidden border-none rounded-[40px] shadow-2xl bg-white max-h-[90vh] flex flex-col">
          <DialogHeader className="p-8 pb-4 shrink-0">
             <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-green-50 flex items-center justify-center text-[#22C55E]">
                   <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                   <DialogTitle className="text-xl font-black text-gray-900 tracking-tight">Accepting Doctor Assignment Request</DialogTitle>
                   <p className="text-[13px] text-gray-400 font-bold uppercase tracking-tight">Schedule initial appointment for {displayName}</p>
                </div>
             </div>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar">
             <div className="grid grid-cols-2 gap-8">
                <div className="space-y-2">
                   <Label className="text-[11px] font-black text-gray-400 uppercase tracking-widest">Appointment Date *</Label>
                   <div className="relative">
                      <Input type="date" value={aptDate} onChange={(e) => setAptDate(e.target.value)} className="h-12 bg-gray-50 border-none rounded-xl font-bold pr-10" />
                   </div>
                </div>
                <div className="space-y-2">
                   <Label className="text-[11px] font-black text-gray-400 uppercase tracking-widest">Appointment Type *</Label>
                   <RadioGroup defaultValue="in-person" className="flex gap-4 pt-2">
                      <div className="flex items-center space-x-2 bg-gray-50 px-6 py-3 rounded-xl border border-transparent has-[:checked]:border-blue-500 has-[:checked]:bg-blue-50 transition-all cursor-pointer">
                         <RadioGroupItem value="in-person" id="in-person" />
                         <Label htmlFor="in-person" className="text-[13px] font-bold cursor-pointer">In-Person</Label>
                      </div>
                      <div className="flex items-center space-x-2 bg-gray-50 px-6 py-3 rounded-xl border border-transparent has-[:checked]:border-blue-500 has-[:checked]:bg-blue-50 transition-all cursor-pointer">
                         <RadioGroupItem value="virtual" id="virtual" />
                         <Label htmlFor="virtual" className="text-[13px] font-bold cursor-pointer">Virtual</Label>
                      </div>
                   </RadioGroup>
                </div>
             </div>

             <div className="grid grid-cols-2 gap-8">
                <div className="space-y-2">
                   <Label className="text-[11px] font-black text-gray-400 uppercase tracking-widest">Appointment Time *</Label>
                   <div className="relative">
                      <Input type="time" value={aptTime} onChange={(e) => setAptTime(e.target.value)} className="h-12 bg-gray-50 border-none rounded-xl font-bold pr-10" />
                   </div>
                </div>
             </div>

             <div className="space-y-2">
                <Label className="text-[11px] font-black text-gray-400 uppercase tracking-widest">Message to Patient (Optional)</Label>
                <Textarea 
                   placeholder="Add any special instructions or notes for the patient..." 
                   className="min-h-[120px] bg-gray-50 border-none rounded-2xl p-6 text-[14px] focus-visible:ring-primary/20 shadow-sm leading-relaxed"
                />
             </div>
          </div>

          <DialogFooter className="p-8 bg-gray-50/50 flex sm:justify-between items-center gap-4 shrink-0">
             <Button variant="outline" onClick={() => setIsAcceptModalOpen(false)} className="h-14 px-10 rounded-2xl font-black text-[14px] text-gray-400 border-gray-100 hover:bg-gray-100 bg-white min-w-[150px]">
                Cancel
             </Button>
             <Button 
                onClick={handleConfirmAssignment}
                disabled={acceptLoading}
                className="h-14 px-12 bg-[#22C55E] hover:bg-green-600 text-white font-black rounded-2xl text-[15px] shadow-lg shadow-green-100 min-w-[200px]"
             >
                {acceptLoading ? "Processing…" : "Confirm Appointment"}
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Final Success Modal */}
      <Dialog open={isSuccessModalOpen} onOpenChange={setIsSuccessModalOpen}>
        <DialogContent showCloseButton={false} className="max-w-sm p-12 overflow-hidden border-none rounded-[40px] shadow-2xl bg-white text-center">
          <div className="flex flex-col items-center gap-6">
            <div className="w-20 h-20 rounded-full bg-green-50 flex items-center justify-center">
              <div className="w-14 h-14 rounded-full bg-[#22C55E] flex items-center justify-center text-white shadow-lg shadow-green-200">
                <CheckCircle2 className="w-8 h-8" />
              </div>
            </div>
            <div className="space-y-3">
              <h2 className="text-xl font-black text-gray-900 tracking-tight">Request Accepted</h2>
              <p className="text-[13px] text-gray-500 font-medium leading-relaxed">
                Patient has been notified of the appointment details.
              </p>
            </div>
            <Link href="/" className="w-full">
              <Button className="w-full h-14 bg-[#22C55E] hover:bg-green-600 text-white font-black rounded-2xl text-[15px] shadow-lg shadow-green-100 transition-all active:scale-[0.98]">
                Return to Home
              </Button>
            </Link>
          </div>
        </DialogContent>
      </Dialog>

      {/* Decline Assignment Modal */}
      <Dialog open={isDeclineModalOpen} onOpenChange={setIsDeclineModalOpen}>
        <DialogContent showCloseButton={false} className="max-w-2xl p-0 overflow-hidden border-none rounded-[40px] shadow-2xl bg-white max-h-[90vh] flex flex-col">
          <DialogHeader className="bg-[#EF4444] p-8 text-white relative shrink-0">
             <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center text-white">
                   <X className="w-6 h-6" />
                </div>
                <div>
                   <DialogTitle className="text-xl font-black text-white tracking-tight">Decline Assignment</DialogTitle>
                   <p className="text-[13px] font-bold opacity-80">This request will be reassigned</p>
                </div>
             </div>
             <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => setIsDeclineModalOpen(false)}
                className="absolute right-8 top-8 text-white hover:bg-white/10 rounded-full"
              >
                <X className="w-5 h-5" />
              </Button>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto p-8 space-y-6 custom-scrollbar">
             <p className="text-[12px] font-black text-gray-400 uppercase tracking-widest mb-2">Reason for Declining</p>
             <div className="space-y-3">
                <DeclineReasonOption label="Patient capacity reached" />
                <DeclineReasonOption label="Not accepting family patients" />
                <DeclineReasonOption label="Specialty mismatch for family needs" />
                <DeclineReasonOption label="Geographic location not convenient" />
                <DeclineReasonOption label="Other" />
             </div>

             <div className="space-y-3 pt-4">
                <Label className="text-[11px] font-black text-gray-400 uppercase tracking-widest">Message to Patient (Optional)</Label>
                <Textarea 
                   placeholder="Add any special instructions or notes for the patient..." 
                   className="min-h-[120px] bg-gray-50 border-none rounded-2xl p-6 text-[14px] focus-visible:ring-red-500/20 shadow-sm leading-relaxed"
                />
             </div>
          </div>

          <DialogFooter className="p-8 bg-gray-50/50 flex sm:justify-between items-center gap-4 shrink-0">
             <Button variant="outline" onClick={() => setIsDeclineModalOpen(false)} className="h-14 px-10 rounded-2xl font-black text-[14px] text-gray-400 border-gray-100 hover:bg-gray-100 bg-white min-w-[150px]">
                Cancel
             </Button>
             <Button 
                onClick={handleConfirmDecline}
                disabled={declineLoading}
                className="h-14 px-12 bg-[#EF4444] hover:bg-red-600 text-white font-black rounded-2xl text-[15px] shadow-lg shadow-red-100 min-w-[200px]"
             >
                {declineLoading ? "Processing…" : "Decline Request"}
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Decline Success Modal */}
      <Dialog open={isDeclineSuccessModalOpen} onOpenChange={setIsDeclineSuccessModalOpen}>
        <DialogContent showCloseButton={false} className="max-w-sm p-12 overflow-hidden border-none rounded-[40px] shadow-2xl bg-white text-center">
          <div className="flex flex-col items-center gap-6">
            <div className="w-20 h-20 rounded-full bg-blue-50 flex items-center justify-center">
              <div className="w-14 h-14 rounded-full bg-blue-500 flex items-center justify-center text-white shadow-lg shadow-blue-200">
                <Clock className="w-8 h-8" />
              </div>
            </div>
            <div className="space-y-3">
              <h2 className="text-xl font-black text-gray-900 tracking-tight">Request Declined</h2>
              <p className="text-[13px] text-gray-500 font-medium leading-relaxed">
                Patient has been notified. This request will be reassigned to another doctor.
              </p>
            </div>
            <Link href="/" className="w-full">
              <Button className="w-full h-14 bg-[#EF4444] hover:bg-red-600 text-white font-black rounded-2xl text-[15px] shadow-lg shadow-red-100 transition-all active:scale-[0.98]">
                Return to Home
              </Button>
            </Link>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function DeclineReasonOption({ label }: { label: string }) {
  return (
    <div className="flex items-center space-x-3 bg-white border border-gray-100 p-4 rounded-2xl cursor-pointer hover:border-red-200 hover:bg-red-50/30 transition-all group">
       <Checkbox className="w-5 h-5 rounded-md border-gray-200 data-[state=checked]:bg-[#EF4444] data-[state=checked]:border-[#EF4444]" />
       <span className="text-[14px] font-bold text-gray-700 transition-colors group-hover:text-red-900">{label}</span>
    </div>
  )
}

function FamilyMemberCard({ name, role, relation, age, active }: { name: string, role: string, relation: string, age: string, active?: boolean }) {
  return (
    <div className={cn(
      "p-5 rounded-2xl border flex items-center justify-between transition-all group cursor-default",
      active ? "bg-white border-[#22C55E]/20 shadow-sm ring-1 ring-[#22C55E]/5" : "bg-white border-gray-100 hover:border-gray-200"
    )}>
       <div className="flex items-center gap-4">
          <Avatar className="h-10 w-10">
             <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`} />
             <AvatarFallback>{name[0]}</AvatarFallback>
          </Avatar>
          <div>
             <p className="text-[13px] font-black text-gray-900 tracking-tight">{name} ({relation})</p>
             <p className="text-[11px] text-gray-400 font-bold uppercase tracking-tight">{age}</p>
          </div>
       </div>
       <Badge variant="outline" className={cn(
          "text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-lg",
          role === "Primary" ? "bg-blue-50 text-blue-600 border-blue-100" : "bg-gray-50 text-gray-400 border-gray-100"
       )}>
          {role}
       </Badge>
    </div>
  )
}

function ReviewStep({ label, time, isDone, isActive, isLast }: { label: string, time: string, isDone?: boolean, isActive?: boolean, isLast?: boolean }) {
  return (
    <div className="flex items-start gap-5 relative z-10">
       <div className={cn(
          "w-9 h-9 rounded-full flex items-center justify-center shrink-0 border-4 border-white transition-all",
          isDone ? "bg-[#22C55E] text-white shadow-lg shadow-green-100" : 
          isActive ? "bg-white text-orange-500 border-orange-100 shadow-md" : 
          "bg-white text-gray-200 border-gray-50"
       )}>
          {isDone ? <Check className="w-4 h-4" /> : <div className="w-2 h-2 rounded-full bg-current" />}
       </div>
       <div className="pt-1.5">
          <p className={cn(
             "text-[13px] font-black tracking-tight",
             isDone || isActive ? "text-gray-900" : "text-gray-300"
          )}>{label}</p>
          <p className={cn(
             "text-[11px] font-bold uppercase tracking-tight",
             isActive ? "text-orange-500" : "text-gray-400"
          )}>{time}</p>
       </div>
    </div>
  )
}
