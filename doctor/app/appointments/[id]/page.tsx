"use client"

import * as React from "react"
import { useParams } from "next/navigation"
import {
  ChevronLeft, Calendar, Clock, MapPin,
  CheckCircle2, Pill, Activity, AlertCircle,
  User, Mail, Phone, FileText
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import Link from "next/link"
import { api } from "@/lib/api"

interface AptData {
  _id?: string
  patient?: { _id?: string; firstName?: string; lastName?: string; email?: string; phone?: string }
  doctor?: { firstName?: string; lastName?: string }
  department?: { name?: string }
  appointmentDate?: string
  appointmentTime?: string
  duration?: number
  type?: string
  status?: string
  reason?: string
  notes?: string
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
  medicalHistory?: { condition?: string }[]
}

interface AptHistoryItem {
  _id?: string
  appointmentDate?: string
  reason?: string
  status?: string
}

interface PrescriptionRx {
  _id?: string
  medications?: { name?: string; dosage?: string; frequency?: string }[]
  createdAt?: string
}

interface DocItem {
  name?: string
  type?: string
  url?: string
}

function getAge(dob?: string) {
  if (!dob) return "—"
  return `${Math.floor((Date.now() - new Date(dob).getTime()) / (365.25 * 24 * 60 * 60 * 1000))} years`
}

function formatRelative(d?: string) {
  if (!d) return "—"
  const diff = Math.floor((Date.now() - new Date(d).getTime()) / (24 * 60 * 60 * 1000))
  if (diff === 0) return "Today"
  if (diff === 1) return "Yesterday"
  if (diff < 7) return `${diff} days ago`
  if (diff < 30) return `${Math.floor(diff / 7)} weeks ago`
  return `${Math.floor(diff / 30)} months ago`
}

export default function AppointmentDetailsPage() {
  const params = useParams()
  const id = params?.id as string | undefined
  const [appointment, setAppointment] = React.useState<AptData | null>(null)
  const [patient, setPatient] = React.useState<PatientData | null>(null)
  const [history, setHistory] = React.useState<AptHistoryItem[]>([])
  const [prescriptions, setPrescriptions] = React.useState<PrescriptionRx[]>([])
  const [documents, setDocuments] = React.useState<DocItem[]>([])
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
            api.get<AptHistoryItem[]>(`/appointments/patient/${patientId}`).then((x) => (Array.isArray(x.data) ? x.data : [])),
            api.get<PrescriptionRx[]>(`/prescriptions/patient/${patientId}`).then((x) => (Array.isArray(x.data) ? x.data : [])),
          ]).then(([p, apts, presc]) => {
            setPatient(p || null)
            setHistory(apts || [])
            setPrescriptions(presc || [])
            const pData = p as PatientData & { documents?: DocItem[] }
            setDocuments(pData?.documents || [])
          })
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return (
      <div className="flex flex-col min-h-screen bg-[#F8FAFC] items-center justify-center">
        <p className="text-[14px] font-bold text-gray-500">Loading appointment…</p>
      </div>
    )
  }

  if (!appointment) {
    return (
      <div className="flex flex-col min-h-screen bg-[#F8FAFC] p-8">
        <Link href="/appointments"><Button variant="ghost" size="icon" className="rounded-full hover:bg-gray-100"><ChevronLeft className="w-5 h-5" /></Button></Link>
        <p className="text-[15px] font-bold text-gray-500 mt-4">Appointment not found.</p>
      </div>
    )
  }

  const pt = appointment.patient
  const displayName = pt ? [pt.firstName, pt.lastName].filter(Boolean).join(" ") : "Patient"
  const initials = displayName ? displayName.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase() : "?"
  const dateStr = appointment.appointmentDate ? new Date(appointment.appointmentDate).toLocaleDateString("en-GB", { weekday: "long", month: "long", day: "numeric", year: "numeric" }) : "—"
  const latestVitals = patient?.vitalSigns?.[(patient.vitalSigns?.length || 1) - 1]
  const bp = latestVitals?.bloodPressure
  const bpStr = bp?.systolic != null && bp?.diastolic != null ? `${bp.systolic}/${bp.diastolic}` : "—"
  const medsFromPresc = prescriptions.flatMap((pr) => pr.medications || []).slice(-6)

  return (
    <div className="flex flex-col min-h-screen bg-[#F8FAFC]">
      <div className="flex items-center justify-between px-8 py-6 bg-white border-b border-border/40 sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <Link href="/appointments">
            <Button variant="ghost" size="icon" className="w-10 h-10 rounded-full hover:bg-gray-100">
              <ChevronLeft className="w-5 h-5 text-gray-600" />
            </Button>
          </Link>
          <div>
            <h1 className="text-[18px] font-black text-gray-900 tracking-tight">Appointment Details</h1>
            <p className="text-[12px] text-gray-400 font-bold uppercase tracking-tight">{dateStr}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="h-11 px-8 rounded-2xl font-black text-[14px] border-gray-100 text-gray-600 bg-white">Reschedule</Button>
          <Link href={`/appointments/${id}/consultation`}>
            <Button className="h-11 px-10 rounded-2xl font-black text-[14px] bg-[#3B82F6] hover:bg-blue-600 shadow-lg shadow-blue-100 border-none text-white transition-all active:scale-[0.98]">
              Start Consultation
            </Button>
          </Link>
        </div>
      </div>

      <main className="p-8 max-w-[1450px] mx-auto w-full grid grid-cols-1 lg:grid-cols-4 gap-12">
        <div className="lg:col-span-3 space-y-10">
          <div className="bg-white border border-border/40 rounded-[32px] p-8 flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-6">
              <Avatar className="h-20 w-20 ring-4 ring-gray-50">
                <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(displayName)}`} />
                <AvatarFallback>{initials}</AvatarFallback>
              </Avatar>
              <div className="space-y-1">
                <div className="flex items-center gap-3">
                  <h2 className="text-[24px] font-black text-gray-900 tracking-tight">{displayName}</h2>
                  <Badge className="bg-[#DCFCE7] text-[#166534] border-none rounded-lg px-4 py-1.5 text-[10px] font-black uppercase tracking-widest">{appointment.status || "—"}</Badge>
                </div>
                <p className="text-[12px] text-gray-400 font-bold uppercase tracking-tight">Appointment ID: #APT-{String(appointment._id || "").slice(-8).toUpperCase()}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <DetailItem icon={Clock} label="Time" value={`${appointment.appointmentTime || "—"}${appointment.duration ? ` - ${appointment.duration} min` : ""}`} />
            <DetailItem icon={MapPin} label="Type" value={appointment.type || "—"} />
            <DetailItem icon={Activity} label="Department" value={appointment.department?.name || "—"} />
            <DetailItem icon={CheckCircle2} label="Status" value={appointment.status || "—"} />
          </div>

          <Tabs defaultValue="overview" className="space-y-10">
            <TabsList className="bg-gray-100/50 p-1 rounded-2xl border-none h-auto w-fit">
              <TabsTrigger value="overview" className="rounded-xl px-10 py-3 font-black text-[13px] data-[state=active]:bg-green-500 data-[state=active]:text-white shadow-none uppercase tracking-widest transition-all">Overview</TabsTrigger>
              <TabsTrigger value="history" className="rounded-xl px-10 py-3 font-black text-[13px] data-[state=active]:bg-green-500 data-[state=active]:text-white shadow-none uppercase tracking-widest transition-all">History</TabsTrigger>
              <TabsTrigger value="documents" className="rounded-xl px-10 py-3 font-black text-[13px] data-[state=active]:bg-green-500 data-[state=active]:text-white shadow-none uppercase tracking-widest transition-all">Documents</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="m-0">
              <div className="bg-white border border-border/40 rounded-[32px] p-8 space-y-10 shadow-sm">
                <div className="space-y-4">
                  <h3 className="text-[12px] font-black text-gray-400 uppercase tracking-widest">Reason for Visit</h3>
                  <p className="text-[15px] font-bold text-gray-700 leading-relaxed">{appointment.reason || "—"}</p>
                </div>
                <div className="space-y-4">
                  <h3 className="text-[12px] font-black text-gray-400 uppercase tracking-widest">Pre-Consultation Notes</h3>
                  <Textarea
                    placeholder="Add your notes here before the consultation..."
                    defaultValue={appointment.notes}
                    className="min-h-[200px] bg-gray-50 border-none rounded-3xl p-8 text-[14px] focus-visible:ring-primary/20 shadow-sm font-medium leading-relaxed"
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="history" className="space-y-4 m-0">
              {history.length === 0 && <p className="text-[14px] text-gray-500 py-8">No prior appointments</p>}
              {history
                .filter((h) => h._id !== id)
                .sort((a, b) => new Date(b.appointmentDate || 0).getTime() - new Date(a.appointmentDate || 0).getTime())
                .slice(0, 10)
                .map((h) => (
                  <div key={h._id} className="bg-white border border-border/40 rounded-[28px] p-6 flex items-center justify-between hover:border-primary/20 transition-all cursor-pointer group shadow-sm">
                    <div className="space-y-1">
                      <p className="text-[14px] font-black text-gray-900">
                        {h.appointmentDate ? new Date(h.appointmentDate).toLocaleDateString("en-GB") : "—"}
                      </p>
                      <p className="text-[12px] text-gray-500 font-bold">{h.reason || "—"}</p>
                    </div>
                    <span className="text-[12px] text-gray-400 font-bold uppercase tracking-tight">{formatRelative(h.appointmentDate)}</span>
                  </div>
                ))}
            </TabsContent>

            <TabsContent value="documents" className="space-y-4 m-0">
              {documents.length === 0 && <p className="text-[14px] text-gray-500 py-8">No documents attached</p>}
              {documents.map((doc, i) => (
                <div key={i} className="bg-white border border-border/40 rounded-[28px] p-6 flex items-center justify-between hover:border-primary/20 transition-all cursor-pointer group shadow-sm">
                  <div className="flex items-center gap-5">
                    <div className="w-12 h-12 rounded-2xl bg-gray-50 flex items-center justify-center text-gray-400 group-hover:text-primary transition-all">
                      <FileText className="w-6 h-6" />
                    </div>
                    <p className="text-[14px] font-black text-gray-900 tracking-tight">{doc.name || "Document"}</p>
                  </div>
                  <Button variant="ghost" className="text-[12px] font-black text-gray-400 group-hover:text-primary uppercase tracking-widest">
                    {doc.url ? "View" : "—"}
                  </Button>
                </div>
              ))}
            </TabsContent>
          </Tabs>
        </div>

        <div className="space-y-10">
          <div className="space-y-6">
            <h3 className="text-[12px] font-black text-gray-400 uppercase tracking-widest">Patient Information</h3>
            <div className="bg-white border border-border/40 rounded-[32px] p-8 space-y-8 shadow-sm">
              <div className="flex items-center gap-4">
                <Avatar className="h-12 w-12 rounded-full ring-2 ring-gray-50">
                  <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(displayName)}`} />
                  <AvatarFallback>{initials}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-[15px] font-black text-gray-900 uppercase tracking-tight">{displayName}</p>
                  <p className="text-[11px] text-gray-400 font-bold uppercase tracking-tight">
                    {getAge(patient?.dateOfBirth)} • {patient?.gender || "—"} • {patient?.bloodGroup || "—"}
                  </p>
                </div>
              </div>
              <div className="space-y-5 pt-4 border-t border-gray-50">
                {(pt?.email || patient?.user?.email) && <InfoItem icon={Mail} value={pt?.email || patient?.user?.email || ""} />}
                {(pt?.phone || patient?.user?.phone) && <InfoItem icon={Phone} value={pt?.phone || patient?.user?.phone || ""} />}
                <div className="flex items-center gap-4">
                  <User className="w-5 h-5 text-gray-400" />
                  <span className="text-[13px] font-bold text-gray-600">Age: {getAge(patient?.dateOfBirth)}</span>
                </div>
                {patient?.bloodGroup && (
                  <div className="flex items-center gap-4">
                    <Activity className="w-5 h-5 text-gray-400" />
                    <span className="text-[13px] font-bold text-gray-600">Blood Type: {patient.bloodGroup}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <h3 className="text-[12px] font-black text-gray-400 uppercase tracking-widest">Latest Vitals</h3>
            <div className="grid grid-cols-1 gap-4">
              <VitalRow label="Blood Pressure" value={bpStr} />
              <VitalRow label="Heart Rate" value={latestVitals?.heartRate != null ? `${latestVitals.heartRate} bpm` : "—"} />
              <VitalRow label="Temperature" value={latestVitals?.temperature != null ? `${latestVitals.temperature} °C` : "—"} />
              <VitalRow label="Weight" value={latestVitals?.weight != null ? `${latestVitals.weight} kg` : "—"} />
            </div>
          </div>

          <div className="space-y-6">
            <h3 className="text-[12px] font-black text-gray-400 uppercase tracking-widest">Current Medication</h3>
            <div className="space-y-3">
              {medsFromPresc.length === 0 && <p className="text-[13px] text-gray-500">None recorded</p>}
              {medsFromPresc.map((m, i) => (
                <div key={i} className="p-6 bg-[#F0F9FF] border border-[#E0F2FE] rounded-[24px] space-y-1">
                  <p className="text-[14px] font-black text-[#0369A1] tracking-tight">{m.name}</p>
                  <p className="text-[11px] text-[#0EA5E9] font-bold uppercase tracking-tight">{m.dosage} {m.frequency ? `• ${m.frequency}` : ""}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <h3 className="text-[12px] font-black text-red-500 uppercase tracking-widest">Allergies</h3>
            {(patient?.allergies || []).length === 0 && <p className="text-[13px] text-gray-500">None recorded</p>}
            {(patient?.allergies || []).map((a, i) => (
              <div key={i} className="p-6 bg-red-50/50 border border-red-100 rounded-[24px] space-y-1">
                <p className="text-[14px] font-black text-red-900 tracking-tight">{a}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}

function DetailItem({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return (
    <div className="bg-white border border-border/40 rounded-3xl p-6 space-y-4 hover:border-primary/20 transition-all shadow-sm">
      <div className="flex items-center gap-3">
        <div className="p-2.5 bg-gray-50 rounded-xl text-gray-400">
          <Icon className="w-5 h-5" />
        </div>
        <span className="text-[11px] font-black text-gray-400 uppercase tracking-widest leading-none">{label}</span>
      </div>
      <p className="text-[15px] font-black text-gray-900 tracking-tight">{value}</p>
    </div>
  )
}

function InfoItem({ icon: Icon, value }: { icon: React.ElementType; value: string }) {
  return (
    <div className="flex items-center gap-4">
      <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400">
        <Icon className="w-5 h-5" />
      </div>
      <span className="text-[13px] font-bold text-gray-600 tracking-tight">{value}</span>
    </div>
  )
}

function VitalRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between p-4 bg-white border border-gray-50 rounded-2xl shadow-sm">
      <span className="text-[13px] font-bold text-gray-400">{label}</span>
      <span className="text-[14px] font-black text-gray-900">{value}</span>
    </div>
  )
}
