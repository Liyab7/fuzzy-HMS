"use client"

import * as React from "react"
import { useParams } from "next/navigation"
import {
  ChevronLeft, Printer, FileDown, Calendar, Clock, User,
  Activity, Pill, Microscope, FileText, Send, CheckCircle2,
  ChevronRight, ArrowLeft
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"
import Link from "next/link"
import { api } from "@/lib/api"
import { getMe } from "@/lib/api"

interface AptData {
  _id?: string
  patient?: { _id?: string; firstName?: string; lastName?: string; email?: string; phone?: string }
  doctor?: { firstName?: string; lastName?: string }
  appointmentDate?: string
  appointmentTime?: string
  duration?: number
  reason?: string
}

interface PatientData {
  user?: { firstName?: string; lastName?: string; email?: string }
  firstName?: string
  lastName?: string
  dateOfBirth?: string
  gender?: string
  bloodGroup?: string
  vitalSigns?: { bloodPressure?: { systolic?: number; diastolic?: number }; heartRate?: number; temperature?: number; weight?: number }[]
}

interface MedItem { name?: string; dosage?: string; frequency?: string; duration?: string }

function getAge(dob?: string) {
  if (!dob) return "—"
  return `${Math.floor((Date.now() - new Date(dob).getTime()) / (365.25 * 24 * 60 * 60 * 1000))} years`
}

export default function ConsultationSummaryPage() {
  const params = useParams()
  const id = params?.id as string | undefined
  const [showSuccessModal, setShowSuccessModal] = React.useState(false)
  const [appointment, setAppointment] = React.useState<AptData | null>(null)
  const [patient, setPatient] = React.useState<PatientData | null>(null)
  const [prescriptions, setPrescriptions] = React.useState<MedItem[]>([])
  const [doctor, setDoctor] = React.useState<{ firstName?: string; lastName?: string } | null>(null)
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    if (!id) {
      setLoading(false)
      return
    }
    setLoading(true)
    Promise.all([
      api.get<AptData>(`/appointments/${id}`).then((r) => r.data),
      getMe(),
    ])
      .then(([apt, me]) => {
        setAppointment(apt || null)
        if (me) setDoctor({ firstName: me.firstName, lastName: me.lastName })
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

  const handleSendSummary = () => {
    setShowSuccessModal(true)
  }

  const pt = appointment?.patient
  const displayName = pt ? [pt.firstName, pt.lastName].filter(Boolean).join(" ") : "Patient"
  const dateStr = appointment?.appointmentDate ? new Date(appointment.appointmentDate).toLocaleDateString("en-GB", { weekday: "long", month: "long", day: "numeric", year: "numeric" }) : "—"
  const timeStr = appointment?.appointmentTime ? `${appointment.appointmentTime}${appointment.duration ? ` - ${appointment.duration} min` : ""}` : "—"
  const latestVitals = patient?.vitalSigns?.[(patient.vitalSigns?.length || 1) - 1]
  const bp = latestVitals?.bloodPressure
  const bpStr = bp?.systolic != null && bp?.diastolic != null ? `${bp.systolic}/${bp.diastolic} mmHg` : "—"
  const doctorName = doctor ? [doctor.firstName, doctor.lastName].filter(Boolean).join(" ") : "Dr."
  const patientEmail = pt?.email || patient?.user?.email || ""

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC]">
        <p className="text-[14px] font-bold text-gray-500">Loading summary…</p>
      </div>
    )
  }

  if (!appointment) {
    return (
      <div className="flex min-h-screen flex-col bg-[#F8FAFC] p-8">
        <Link href="/appointments">
          <Button variant="ghost" size="icon" className="rounded-full hover:bg-gray-100">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <p className="mt-4 text-[15px] font-bold text-gray-500">Appointment not found.</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#F8FAFC]">
      {/* Top Navigation */}
      <div className="flex items-center justify-between px-8 py-4 bg-white border-b border-border/40 sticky top-0 z-20">
        <div className="flex items-center gap-4">
          <Link href={`/appointments/${id}/consultation`}>
            <Button variant="ghost" size="icon" className="rounded-full hover:bg-gray-100">
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </Button>
          </Link>
          <div className="flex flex-col">
            <h1 className="text-[16px] font-black text-gray-900">Consultation Summary</h1>
            <p className="text-[11px] font-bold text-gray-400 uppercase tracking-tight">Review and send to patient</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="rounded-xl font-bold h-10 px-6 gap-2 border-gray-200">
            <Printer className="w-4 h-4" /> Print
          </Button>
          <Button className="bg-[#3B82F6] hover:bg-blue-600 text-white font-bold h-10 px-6 rounded-xl border-none shadow-lg shadow-blue-100 gap-2">
            <FileDown className="w-4 h-4" /> Download PDF
          </Button>
        </div>
      </div>

      <main className="p-8 max-w-[1400px] mx-auto w-full grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Summary Document */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-none shadow-xl shadow-gray-200/50 rounded-[32px] overflow-hidden">
            {/* Document Header */}
            <div className="bg-[#22C55E] p-8 text-white">
              <div className="flex justify-between items-start mb-8">
                <div className="space-y-1">
                  <h2 className="text-[22px] font-black tracking-tight">Medical Consultation Summary</h2>
                  <p className="text-[13px] font-bold opacity-90">Premier Care Hospital</p>
                </div>
                <div className="text-right">
                  <p className="text-[14px] font-black">{doctorName}</p>
                  <p className="text-[11px] font-bold opacity-80 uppercase">Physician</p>
                </div>
              </div>
              <div className="flex gap-8">
                <div className="space-y-1">
                  <p className="text-[10px] font-bold uppercase opacity-80 tracking-widest">Date</p>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    <span className="text-[14px] font-black">{dateStr}</span>
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-bold uppercase opacity-80 tracking-widest">Time</p>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    <span className="text-[14px] font-black">{timeStr}</span>
                  </div>
                </div>
              </div>
            </div>

            <CardContent className="p-8 space-y-10 bg-white">
              {/* Patient Info */}
              <section className="space-y-4">
                <div className="flex items-center gap-2 mb-2">
                  <User className="w-4 h-4 text-gray-400" />
                  <h3 className="text-[12px] font-black text-gray-400 uppercase tracking-widest">Patient Information</h3>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 bg-gray-50/50 p-6 rounded-2xl border border-gray-100">
                  <InfoItem label="Name" value={displayName} />
                  <InfoItem label="Appointment ID" value={`APT-${String(appointment._id || "").slice(-8).toUpperCase()}`} />
                  <InfoItem label="Age / Gender" value={`${getAge(patient?.dateOfBirth)} • ${patient?.gender || "—"}`} />
                  <InfoItem label="Blood Type" value={patient?.bloodGroup || "—"} />
                </div>
              </section>

              {/* Vitals */}
              <section className="space-y-4">
                <div className="flex items-center gap-2 mb-2">
                  <Activity className="w-4 h-4 text-gray-400" />
                  <h3 className="text-[12px] font-black text-gray-400 uppercase tracking-widest">Vital Signs</h3>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <VitalBadge label="Blood Pressure" value={bpStr || "—"} color="bg-red-50 text-red-600" />
                  <VitalBadge label="Heart Rate" value={latestVitals?.heartRate != null ? `${latestVitals.heartRate} bpm` : "—"} color="bg-purple-50 text-purple-600" />
                  <VitalBadge label="Temperature" value={latestVitals?.temperature != null ? `${latestVitals.temperature} °C` : "—"} color="bg-orange-50 text-orange-600" />
                  <VitalBadge label="Weight" value={latestVitals?.weight != null ? `${latestVitals.weight} kg` : "—"} color="bg-blue-50 text-blue-600" />
                  <VitalBadge label="Height" value="—" color="bg-indigo-50 text-indigo-600" />
                  <VitalBadge label="Saturation" value="—" color="bg-sky-50 text-sky-600" />
                </div>
              </section>

              {/* Physical Exam */}
              <section className="space-y-4">
                <h3 className="text-[12px] font-black text-gray-400 uppercase tracking-widest">Physical Examination</h3>
                <div className="p-6 bg-gray-50/50 rounded-2xl border border-gray-100 leading-relaxed text-[14px] text-gray-700">
                  Patient appears well-nourished and in no acute distress. Cardiovascular examination reveals regular rate and rhythm with no murmurs. Respiratory system clear to auscultation bilaterally. Abdomen soft and non-tender. No peripheral edema noted.
                </div>
              </section>

              {/* Diagnosis */}
              <section className="space-y-4">
                <h3 className="text-[12px] font-black text-gray-400 uppercase tracking-widest">Diagnosis</h3>
                <div className="p-4 bg-blue-50/30 border border-blue-100 rounded-2xl text-[14px] font-bold text-blue-800">
                  Vitamin D deficiency (ICD-10: E55.9), Mild iron deficiency anemia (ICD-10: D50.9)
                </div>
              </section>

              {/* Prescriptions */}
              <section className="space-y-4">
                <div className="flex items-center gap-2 mb-2">
                  <Pill className="w-4 h-4 text-gray-400" />
                  <h3 className="text-[12px] font-black text-gray-400 uppercase tracking-widest">Prescriptions</h3>
                </div>
                <div className="space-y-3">
                  {prescriptions.length === 0 && <p className="text-[13px] text-gray-500 py-2">No prescriptions on record</p>}
                  {prescriptions.slice(0, 8).map((m, i) => (
                    <PrescriptionCard
                      key={i}
                      name={m.name || "—"}
                      instruction={[m.dosage, m.frequency, m.duration].filter(Boolean).join(" • ")}
                    />
                  ))}
                </div>
              </section>

              {/* Lab Tests */}
              <section className="space-y-4">
                <div className="flex items-center gap-2 mb-2">
                  <Microscope className="w-4 h-4 text-gray-400" />
                  <h3 className="text-[12px] font-black text-gray-400 uppercase tracking-widest">Lab Test Ordered</h3>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center gap-3 p-4 bg-green-50/50 border border-green-100 rounded-xl">
                    <div className="w-5 h-5 rounded-full bg-[#22C55E] flex items-center justify-center text-white">
                      <CheckCircle2 className="w-3 h-3" />
                    </div>
                    <span className="text-[13px] font-bold text-green-800">Complete Blood Count (CBC)</span>
                  </div>
                  <div className="flex items-center gap-3 p-4 bg-green-50/50 border border-green-100 rounded-xl">
                    <div className="w-5 h-5 rounded-full bg-[#22C55E] flex items-center justify-center text-white">
                      <CheckCircle2 className="w-3 h-3" />
                    </div>
                    <span className="text-[13px] font-bold text-green-800">Complete Blood Count (CBC)</span>
                  </div>
                </div>
              </section>

              {/* Treatment Plan */}
              <section className="space-y-4">
                <div className="flex items-center gap-2 mb-2">
                  <FileText className="w-4 h-4 text-gray-400" />
                  <h3 className="text-[12px] font-black text-gray-400 uppercase tracking-widest">Treatment Plan & Instructions</h3>
                </div>
                <div className="p-8 bg-[#EFF6FF]/60 border border-[#DBEAFE] rounded-[32px] leading-relaxed text-[14px] text-gray-800 italic">
                  "Patient advised to increase sun exposure and consume iron-rich foods. Continue current medications for hypertension and diabetes as prescribed. Monitor symptom and return for follow-up in 4 weeks."
                </div>
              </section>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Actions */}
        <div className="space-y-8">
          {/* Send To Card */}
          <Card className="border-none shadow-lg shadow-gray-200/50 rounded-[32px]">
            <CardContent className="p-8 space-y-6">
              <h3 className="text-[14px] font-black text-gray-900">Send Summary To</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-green-50 rounded-2xl border border-green-100 cursor-pointer">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[13px] font-black text-green-900">Patient</span>
                    <span className="text-[11px] text-green-600 font-bold">{patientEmail || "—"}</span>
                  </div>
                  <Checkbox checked className="w-5 h-5 rounded-md border-green-200 data-[state=checked]:bg-[#22C55E]" />
                </div>
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100 opacity-60">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[13px] font-black text-gray-900">Insurance Provider</span>
                    <span className="text-[11px] text-gray-400 font-bold">File Claims processing</span>
                  </div>
                  <Checkbox className="w-5 h-5 rounded-md border-gray-200" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Follow-up Card */}
          <Card className="border-none shadow-lg shadow-gray-200/50 rounded-[32px]">
            <CardContent className="p-8 space-y-6">
              <h3 className="text-[14px] font-black text-gray-900">Schedule Follow-up</h3>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-[11px] font-black text-gray-400 uppercase tracking-widest">Date</Label>
                  <div className="relative">
                    <Input defaultValue="05/12/2025" className="h-12 bg-gray-50 border-none rounded-xl font-bold pr-10" />
                    <Calendar className="w-4 h-4 text-gray-400 absolute right-4 top-1/2 -translate-y-1/2" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-[11px] font-black text-gray-400 uppercase tracking-widest">Type</Label>
                  <Select defaultValue="in-person">
                    <SelectTrigger className="h-12 bg-gray-50 border-none rounded-xl font-bold">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="in-person">In-Person</SelectItem>
                      <SelectItem value="virtual">Virtual</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          <Button 
            onClick={handleSendSummary}
            className="w-full h-16 bg-[#22C55E] hover:bg-green-600 text-white font-black rounded-3xl text-[16px] shadow-xl shadow-green-100 transition-all active:scale-[0.98] flex gap-3"
          >
            <Send className="w-5 h-5" /> Send Summary
          </Button>
        </div>
      </main>

      {/* Success Modal */}
      <Dialog open={showSuccessModal} onOpenChange={setShowSuccessModal}>
        <DialogContent className="max-w-sm p-12 overflow-hidden border-none rounded-[40px] shadow-2xl bg-white text-center">
          <div className="flex flex-col items-center gap-6">
            <div className="w-20 h-20 rounded-full bg-green-50 flex items-center justify-center">
              <div className="w-14 h-14 rounded-full bg-[#22C55E] flex items-center justify-center text-white shadow-lg shadow-green-200">
                <CheckCircle2 className="w-8 h-8" />
              </div>
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-black text-gray-900">Consultation Completed</h2>
              <p className="text-[13px] text-gray-500 font-medium leading-relaxed">
                Summary has been sent successfully to the patient and hospital records.
              </p>
            </div>
            <Link href="/" className="w-full">
              <Button className="w-full h-12 bg-[#22C55E] hover:bg-green-600 text-white font-black rounded-xl">
                Return to Home
              </Button>
            </Link>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function InfoItem({ label, value }: { label: string, value: string }) {
  return (
    <div className="space-y-1">
      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tight">{label}</p>
      <p className="text-[13px] font-black text-gray-900">{value}</p>
    </div>
  )
}

function VitalBadge({ label, value, color }: { label: string, value: string, color: string }) {
  return (
    <div className={cn("p-4 rounded-2xl flex flex-col gap-1 transition-all hover:scale-[1.02]", color.split(' ')[0])}>
      <span className="text-[9px] font-black uppercase tracking-widest opacity-60 mb-1">{label}</span>
      <span className={cn("text-[14px] font-black", color.split(' ')[1])}>{value}</span>
    </div>
  )
}

function PrescriptionCard({ name, instruction }: { name: string, instruction: string }) {
  return (
    <div className="p-5 bg-blue-50/40 border border-blue-100 rounded-2xl space-y-1 group hover:border-blue-300 transition-all cursor-default">
      <p className="text-[14px] font-black text-gray-900">{name}</p>
      <p className="text-[12px] text-blue-600 font-bold">{instruction}</p>
    </div>
  )
}
