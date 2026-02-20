"use client"

import * as React from "react"
import { useParams } from "next/navigation"
import {
  ChevronLeft, Printer, Share2, Edit3, User,
  Activity, Heart, Thermometer, Weight, Ruler,
  Droplets, Clipboard, Pill, FlaskConical,
  Calendar, Clock, MapPin, FileText, Download,
  Plus, ArrowRight, CheckCircle2
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"
import Link from "next/link"
import { api } from "@/lib/api"

interface ConsultationData {
  _id?: string
  chiefComplaint?: string
  diagnosis?: string
  notes?: string
  status?: string
  followUpDate?: string
  patient?: { _id?: string; firstName?: string; lastName?: string }
  doctor?: { firstName?: string; lastName?: string }
  appointment?: { appointmentDate?: string; appointmentTime?: string; duration?: number; reason?: string }
}

interface PatientData {
  dateOfBirth?: string
  gender?: string
  bloodGroup?: string
  vitalSigns?: { bloodPressure?: { systolic?: number; diastolic?: number }; heartRate?: number; temperature?: number; weight?: number }[]
}

interface PrescItem {
  medications?: { name?: string; dosage?: string; frequency?: string; duration?: string }[]
}

function getAge(dob?: string) {
  if (!dob) return "—"
  return `${Math.floor((Date.now() - new Date(dob).getTime()) / (365.25 * 24 * 60 * 60 * 1000))} years`
}

export default function ConsultationDetailsPage() {
  const params = useParams()
  const id = params?.id as string | undefined
  const [consultation, setConsultation] = React.useState<ConsultationData | null>(null)
  const [patient, setPatient] = React.useState<PatientData | null>(null)
  const [prescriptions, setPrescriptions] = React.useState<PrescItem[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    if (!id) {
      setLoading(false)
      return
    }
    setLoading(true)
    api
      .get<ConsultationData>(`/consultations/${id}`)
      .then((r) => r.data)
      .then((cons) => {
        setConsultation(cons || null)
        const patientId = cons?.patient?._id
        if (patientId) {
          return Promise.all([
            api.get<PatientData>(`/patients/${patientId}`).then((x) => x.data),
            api.get<PrescItem[]>(`/prescriptions?consultationId=${id}`).then((x) => (Array.isArray(x.data) ? x.data : [])),
          ]).then(([p, presc]) => {
            setPatient(p || null)
            setPrescriptions(presc || [])
          })
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [id])

  const displayName = consultation?.patient
    ? [consultation.patient.firstName, consultation.patient.lastName].filter(Boolean).join(" ")
    : "Patient"
  const doctorName = consultation?.doctor
    ? [consultation.doctor.firstName, consultation.doctor.lastName].filter(Boolean).join(" ")
    : "—"
  const dateStr = consultation?.appointment?.appointmentDate
    ? new Date(consultation.appointment.appointmentDate).toLocaleDateString("en-GB", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : "—"
  const timeStr = consultation?.appointment?.appointmentTime
    ? `${consultation.appointment.appointmentTime}${consultation.appointment.duration ? ` - ${consultation.appointment.duration} min` : ""}`
    : "—"
  const latestVitals = patient?.vitalSigns?.[(patient.vitalSigns?.length || 1) - 1]
  const bp = latestVitals?.bloodPressure
  const bpStr = bp?.systolic != null && bp?.diastolic != null ? `${bp.systolic}/${bp.diastolic}` : "—"
  const title = consultation?.chiefComplaint || consultation?.appointment?.reason || "Consultation"

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC]">
        <p className="text-[14px] font-bold text-gray-500">Loading consultation…</p>
      </div>
    )
  }

  if (!consultation) {
    return (
      <div className="flex min-h-screen flex-col bg-[#F8FAFC] p-8">
        <Link href="/consultations">
          <Button variant="ghost" size="icon" className="rounded-full hover:bg-gray-100">
            <ChevronLeft className="h-5 w-5" />
          </Button>
        </Link>
        <p className="mt-4 text-[15px] font-bold text-gray-500">Consultation not found.</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#F8FAFC]">
      {/* Top Header */}
      <div className="flex items-center justify-between px-8 py-5 bg-white border-b border-border/40 sticky top-0 z-20">
        <div className="flex items-center gap-4">
          <Link href="/consultations">
            <Button variant="ghost" size="icon" className="rounded-full hover:bg-gray-100">
              <ChevronLeft className="w-5 h-5 text-gray-600" />
            </Button>
          </Link>
          <div className="flex flex-col">
            <div className="flex items-center gap-3">
              <h1 className="text-[16px] font-black text-gray-900 tracking-tight">{title}</h1>
              <Badge className="bg-green-50 text-green-600 border-none px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest">{consultation.status || "—"}</Badge>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="rounded-xl font-bold h-10 px-5 text-gray-600 border-gray-100 bg-white">Export</Button>
          <Button variant="outline" className="rounded-xl font-bold h-10 px-5 text-gray-600 border-gray-100 bg-white">Print</Button>
          <Button className="bg-[#3B82F6] hover:bg-blue-600 text-white font-bold h-10 px-6 rounded-xl border-none shadow-lg shadow-blue-100">Edit Record</Button>
        </div>
      </div>

      <main className="p-8 max-w-[1400px] mx-auto w-full space-y-8">
        {/* Hero Banner */}
        <div className="bg-[#22C55E] rounded-[32px] overflow-hidden shadow-2xl shadow-green-100/50 text-white">
          <div className="p-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-10">
            <div className="space-y-6">
               <div className="space-y-1">
                  <h2 className="text-[32px] font-black tracking-tight uppercase">{title}</h2>
                  <p className="text-[14px] font-bold opacity-80 uppercase tracking-widest">Premier Care Hospital</p>
               </div>
               
               <div className="flex flex-wrap gap-8 items-center border-t border-white/20 pt-8">
                  <div className="flex items-center gap-3">
                     <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-md">
                        <Calendar className="w-5 h-5" />
                     </div>
                     <div>
                        <p className="text-[10px] font-black opacity-60 uppercase tracking-widest">Date</p>
                        <p className="text-[14px] font-black">{dateStr}</p>
                     </div>
                  </div>
                  <div className="flex items-center gap-3">
                     <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-md">
                        <Clock className="w-5 h-5" />
                     </div>
                     <div>
                        <p className="text-[10px] font-black opacity-60 uppercase tracking-widest">Time</p>
                        <p className="text-[14px] font-black">{timeStr}</p>
                     </div>
                  </div>
               </div>
            </div>
            
            <div className="flex items-center gap-4 bg-white/10 p-5 rounded-3xl backdrop-blur-md border border-white/20">
               <Avatar className="h-12 w-12 border-2 border-white/30">
                  <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(doctorName)}`} />
                  <AvatarFallback>{doctorName.slice(0, 2).toUpperCase()}</AvatarFallback>
               </Avatar>
               <div>
                  <p className="text-[14px] font-black">Dr. {doctorName}</p>
                  <p className="text-[11px] font-bold opacity-70 uppercase tracking-widest leading-none">Family Medicine</p>
               </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Patient Info Card */}
            <Card className="border-none shadow-sm rounded-[32px] bg-white overflow-hidden">
               <CardContent className="p-8 space-y-8">
                  <div className="flex items-center gap-4 border-l-4 border-blue-500 pl-4">
                     <User className="w-5 h-5 text-blue-500" />
                     <h3 className="text-[14px] font-black text-gray-900 uppercase tracking-widest">Patient Information</h3>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                     <div className="space-y-1">
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Name</p>
                        <p className="text-[15px] font-black text-gray-900 tracking-tight">{displayName}</p>
                     </div>
                     <div className="space-y-1">
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Consultation ID</p>
                        <p className="text-[15px] font-black text-gray-900 tracking-tight">#{String(consultation._id || "").slice(-8).toUpperCase()}</p>
                     </div>
                     <div className="space-y-1">
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Age / Gender</p>
                        <p className="text-[15px] font-black text-gray-900 tracking-tight">{getAge(patient?.dateOfBirth)} | {patient?.gender || "—"}</p>
                     </div>
                     <div className="space-y-1">
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Blood Type</p>
                        <p className="text-[18px] font-black text-red-500">{patient?.bloodGroup || "—"}</p>
                     </div>
                  </div>
               </CardContent>
            </Card>

            {/* Vital Signs Grid */}
            <div className="space-y-4">
               <div className="flex items-center gap-4 border-l-4 border-orange-400 pl-4">
                  <Activity className="w-5 h-5 text-orange-500" />
                  <h3 className="text-[14px] font-black text-gray-900 uppercase tracking-widest">Vital Signs</h3>
               </div>
               <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                  <VitalCard label="Blood Pressure" value={bpStr || "—"} unit="mmHg" icon={<Activity className="text-red-500" />} bg="bg-red-50" />
                  <VitalCard label="Heart Rate" value={latestVitals?.heartRate != null ? String(latestVitals.heartRate) : "—"} unit="bpm" icon={<Heart className="text-pink-500" />} bg="bg-pink-50" />
                  <VitalCard label="Temperature" value={latestVitals?.temperature != null ? String(latestVitals.temperature) : "—"} unit="C" icon={<Thermometer className="text-orange-500" />} bg="bg-orange-50" />
                  <VitalCard label="Weight" value={latestVitals?.weight != null ? String(latestVitals.weight) : "—"} unit="kg" icon={<Weight className="text-blue-500" />} bg="bg-blue-50" />
                  <VitalCard label="Height" value="—" unit="cm" icon={<Ruler className="text-indigo-500" />} bg="bg-indigo-50" />
                  <VitalCard label="Saturation" value="—" unit="%" icon={<Droplets className="text-teal-500" />} bg="bg-teal-50" />
               </div>
            </div>

            {/* Physical Examination */}
            <div className="space-y-4">
               <div className="flex items-center gap-4 border-l-4 border-purple-500 pl-4">
                  <Clipboard className="w-5 h-5 text-purple-500" />
                  <h3 className="text-[14px] font-black text-gray-900 uppercase tracking-widest">Physical Examination</h3>
               </div>
               <div className="p-8 bg-white border border-border/40 rounded-[32px] text-[14px] text-gray-600 leading-relaxed font-medium">
                  {consultation.notes || "No physical examination notes recorded."}
               </div>
            </div>

            {/* Diagnosis */}
            <div className="space-y-4">
               <div className="flex items-center gap-4 border-l-4 border-blue-600 pl-4">
                  <FileText className="w-5 h-5 text-blue-600" />
                  <h3 className="text-[14px] font-black text-gray-900 uppercase tracking-widest">Diagnosis</h3>
               </div>
               <div className="flex flex-wrap gap-4">
                  {consultation.diagnosis ? (
                    <Badge className="bg-blue-50 text-blue-600 border border-blue-100 px-6 py-3 rounded-2xl font-black text-[13px] tracking-tight">
                      {consultation.diagnosis}
                    </Badge>
                  ) : (
                    <p className="text-gray-500 text-[14px]">No diagnosis recorded.</p>
                  )}
               </div>
            </div>

            {/* Prescriptions */}
            <div className="space-y-4">
               <div className="flex items-center gap-4 border-l-4 border-indigo-500 pl-4">
                  <Pill className="w-5 h-5 text-indigo-500" />
                  <h3 className="text-[14px] font-black text-gray-900 uppercase tracking-widest">Prescriptions</h3>
               </div>
               <div className="grid grid-cols-1 gap-4">
                  {prescriptions.length === 0 && <p className="text-gray-500 text-[14px] py-4">No prescriptions for this consultation.</p>}
                  {prescriptions.flatMap((p) => p.medications || []).map((m, i) => (
                    <div key={i} className="p-6 bg-[#F0F7FF] border border-blue-100 rounded-[28px] space-y-1">
                      <p className="text-[15px] font-black text-blue-900 tracking-tight">{m.name || "—"}</p>
                      <p className="text-[12px] text-blue-500 font-bold uppercase tracking-tight">{[m.dosage, m.frequency, m.duration].filter(Boolean).join(" • ")}</p>
                    </div>
                  ))}
               </div>
            </div>

            {/* Lab Tests */}
            <div className="space-y-4">
               <div className="flex items-center gap-4 border-l-4 border-teal-500 pl-4">
                  <FlaskConical className="w-5 h-5 text-teal-500" />
                  <h3 className="text-[14px] font-black text-gray-900 uppercase tracking-widest">Lab Test Ordered</h3>
               </div>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <p className="text-gray-500 text-[14px] col-span-2">Lab tests are managed separately. No lab orders linked to this consultation.</p>
               </div>
            </div>

            {/* Treatment Plan */}
            <div className="space-y-4 pt-4 border-t border-gray-100">
               <h3 className="text-[14px] font-black text-gray-400 uppercase tracking-widest">Treatment Plan & Instructions</h3>
               <div className="p-8 bg-[#F8FAFC] border border-gray-100 rounded-[32px] text-[14px] text-gray-600 leading-relaxed font-medium italic">
                  {consultation.notes || "No treatment plan recorded."}
               </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            <Card className="border-none shadow-sm rounded-[32px] bg-white overflow-hidden">
               <CardContent className="p-8 space-y-8">
                  <div className="space-y-6">
                     <h3 className="text-[12px] font-black text-gray-400 uppercase tracking-widest">Visit Information</h3>
                     <div className="space-y-4">
                        <InfoRow label="Visit Type" value={consultation.appointment?.reason || "—"} />
                        <InfoRow label="Duration" value={consultation.appointment?.duration ? `${consultation.appointment.duration} minutes` : "—"} />
                        <InfoRow label="Location" value="Premier Care Hospital - Room 305" />
                        <div className="pt-4 border-t border-gray-50">
                           <p className="text-[11px] text-gray-400 font-bold uppercase tracking-tight">Record Created</p>
                           <p className="text-[13px] font-bold text-gray-600">Dec 7, 2025 at 2:50 PM</p>
                        </div>
                     </div>
                  </div>

                  <div className="p-6 bg-orange-50 rounded-[28px] space-y-4 border border-orange-100/50">
                     <div className="space-y-1">
                        <h4 className="text-[14px] font-black text-orange-900 tracking-tight">Follow-up Required</h4>
                        <p className="text-[12px] text-orange-600 font-medium leading-relaxed">Schedule follow-up in 4 months and return results on blood work.</p>
                     </div>
                     <Button className="w-full bg-[#F97316] hover:bg-orange-600 text-white font-black rounded-2xl h-11 text-[13px] shadow-lg shadow-orange-100 border-none transition-all active:scale-[0.98]">
                        Schedule Follow-up
                     </Button>
                  </div>

                  <div className="space-y-6">
                     <h3 className="text-[12px] font-black text-gray-400 uppercase tracking-widest">Attached Documents</h3>
                     <div className="space-y-3">
                        <div className="p-4 bg-gray-50 rounded-2xl flex items-center justify-between group cursor-pointer hover:bg-gray-100/80 transition-all">
                           <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-xl bg-red-50 flex items-center justify-center text-red-500">
                                 <FileText className="w-5 h-5" />
                              </div>
                              <div>
                                 <p className="text-[13px] font-black text-gray-900 tracking-tight">Blood Test Results - Dec 2025.pdf</p>
                                 <p className="text-[11px] text-gray-400 font-bold uppercase">1.2 MB</p>
                              </div>
                           </div>
                           <Button variant="ghost" size="icon" className="text-gray-400 group-hover:text-primary rounded-xl">
                              <Download className="w-4 h-4" />
                           </Button>
                        </div>
                        <Button variant="outline" className="w-full h-12 rounded-2xl border-dashed border-2 border-gray-200 text-gray-400 font-bold text-[13px] hover:border-primary hover:text-primary transition-all">
                           Upload Document
                        </Button>
                     </div>
                  </div>
               </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}

function VitalCard({ label, value, unit, icon, bg }: { label: string, value: string, unit: string, icon: React.ReactNode, bg: string }) {
  return (
    <div className={cn("p-6 rounded-[32px] space-y-3 transition-all cursor-default border border-transparent hover:border-gray-100 bg-white shadow-sm")}>
      <div className="flex items-center gap-3">
        <div className={cn("w-10 h-10 rounded-2xl flex items-center justify-center", bg)}>
          {icon}
        </div>
        <p className="text-[11px] font-black text-gray-400 uppercase tracking-widest leading-none">{label}</p>
      </div>
      <div>
        <span className="text-[20px] font-black text-gray-900 tracking-tight">{value}</span>
        <span className="text-[12px] font-bold text-gray-400 ml-2 uppercase tracking-widest">{unit}</span>
      </div>
    </div>
  )
}

function InfoRow({ label, value }: { label: string, value: string }) {
  return (
    <div className="space-y-1">
      <p className="text-[10px] text-gray-400 font-black uppercase tracking-tight">{label}</p>
      <p className="text-[14px] font-bold text-gray-900 tracking-tight">{value}</p>
    </div>
  )
}
