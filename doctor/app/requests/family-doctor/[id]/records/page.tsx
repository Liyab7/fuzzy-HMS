"use client"

import * as React from "react"
import { useParams } from "next/navigation"
import {
  ChevronLeft, Printer, FileDown, User, Heart, Activity,
  Thermometer, Weight, Ruler, AlertCircle, Pill, ClipboardList,
  Calendar, CheckCircle2, Loader2
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { cn } from "@/lib/utils"
import Link from "next/link"
import { api } from "@/lib/api"

interface VitalSign {
  bloodPressure?: { systolic?: number; diastolic?: number }
  heartRate?: number
  temperature?: number
  weight?: number
  height?: number
  recordedAt?: string | Date
}

interface MedicalHistoryItem {
  condition?: string
  diagnosisDate?: string
  status?: string
  notes?: string
}

interface PrescriptionRx {
  _id?: string
  medications?: { name?: string; dosage?: string; frequency?: string; duration?: string }[]
  createdAt?: string
  doctor?: { firstName?: string; lastName?: string }
}

interface AppointmentItem {
  _id?: string
  appointmentDate?: string
  appointmentTime?: string
  status?: string
}

interface FullPatient {
  _id?: string
  user?: { _id?: string; firstName?: string; lastName?: string }
  firstName?: string
  lastName?: string
  dateOfBirth?: string
  gender?: string
  bloodGroup?: string
  allergies?: string[]
  vitalSigns?: VitalSign[]
  medicalHistory?: MedicalHistoryItem[]
}

interface TaskResp {
  _id?: string
  relatedPatient?: { _id?: string; firstName?: string; lastName?: string } | string
}

function getAge(dob?: string) {
  if (!dob) return "—"
  const birth = new Date(dob)
  const now = new Date()
  return `${Math.floor((now.getTime() - birth.getTime()) / (365.25 * 24 * 60 * 60 * 1000))} years`
}

function getDisplayName(p?: FullPatient) {
  if (!p) return "Patient"
  const u = p.user
  if (u?.firstName || u?.lastName) return [u.firstName, u.lastName].filter(Boolean).join(" ").trim()
  if (p.firstName || p.lastName) return [p.firstName, p.lastName].filter(Boolean).join(" ").trim()
  return "Patient"
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase() || "?"
}

function formatDate(d?: string) {
  if (!d) return "—"
  return new Date(d).toLocaleDateString("en-GB", { month: "short", day: "numeric", year: "numeric" })
}

export default function FamilyMedicalRecordsPage() {
  const params = useParams()
  const id = params?.id as string | undefined
  const [task, setTask] = React.useState<TaskResp | null>(null)
  const [patient, setPatient] = React.useState<FullPatient | null>(null)
  const [prescriptions, setPrescriptions] = React.useState<PrescriptionRx[]>([])
  const [appointments, setAppointments] = React.useState<AppointmentItem[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (!id) {
      setLoading(false)
      return
    }
    setLoading(true)
    setError(null)
    api
      .get<TaskResp>(`/tasks/${id}`)
      .then((r) => r.data)
      .then((t) => {
        setTask(t || null)
        const rp = t?.relatedPatient
        const userId = typeof rp === "object" && rp ? rp._id : (typeof rp === "string" ? rp : null)
        if (!userId) {
          setLoading(false)
          setError("No patient linked to this request.")
          return
        }
        return Promise.all([
          api.get<FullPatient>(`/patients/${userId}`).then((r) => r.data),
          api.get<PrescriptionRx[]>(`/prescriptions/patient/${userId}`).then((r) => Array.isArray(r.data) ? r.data : []).catch(() => []),
          api.get<AppointmentItem[]>(`/appointments/patient/${userId}`).then((r) => Array.isArray(r.data) ? r.data : []).catch(() => []),
        ]).then(([p, presc, apts]) => {
          setPatient(p || null)
          setPrescriptions(presc || [])
          setAppointments(apts || [])
        })
      })
      .catch(() => setError("Request or patient not found."))
      .finally(() => setLoading(false))
  }, [id])

  const latestVitals = patient?.vitalSigns?.[patient.vitalSigns.length - 1]
  const allergies = patient?.allergies || []
  const conditions = patient?.medicalHistory || []
  const medCount = prescriptions.reduce((n: number, pr: PrescriptionRx) => n + (pr.medications?.length || 0), 0)
  const displayName = getDisplayName(patient)

  if (loading) {
    return (
      <div className="flex flex-col min-h-screen bg-[#F8FAFC] items-center justify-center gap-4">
        <Loader2 className="w-10 h-10 animate-spin text-[#3B82F6]" />
        <p className="text-[14px] font-bold text-gray-500">Loading records…</p>
      </div>
    )
  }

  if (error || !patient) {
    return (
      <div className="flex flex-col min-h-screen bg-[#F8FAFC] p-8">
        <div className="flex items-center gap-4 mb-6">
          <Link href={id ? `/requests/family-doctor/${id}` : "/requests/family-doctor"}>
            <Button variant="ghost" size="icon" className="rounded-full hover:bg-gray-100">
              <ChevronLeft className="w-5 h-5 text-gray-600" />
            </Button>
          </Link>
          <h1 className="text-[16px] font-black text-gray-900">Family Medical Records</h1>
        </div>
        <Card className="border-none shadow-sm rounded-[32px] p-10">
          <p className="text-[15px] font-bold text-gray-500">{error || "Patient not found."}</p>
        </Card>
      </div>
    )
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#F8FAFC]">
      <div className="flex items-center justify-between px-8 py-4 bg-white border-b border-border/40 sticky top-0 z-20">
        <div className="flex items-center gap-4">
          <Link href={`/requests/family-doctor/${id}`}>
            <Button variant="ghost" size="icon" className="rounded-full hover:bg-gray-100">
              <ChevronLeft className="w-5 h-5 text-gray-600" />
            </Button>
          </Link>
          <div className="flex flex-col">
            <h1 className="text-[16px] font-black text-gray-900 tracking-tight">Family Medical Records</h1>
            <p className="text-[11px] font-bold text-gray-400 uppercase tracking-tight">Medical history for {displayName}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="rounded-xl font-bold h-10 px-6 gap-2 border-gray-200">
            <Printer className="w-4 h-4" /> Print All
          </Button>
          <Button className="bg-[#3B82F6] hover:bg-blue-600 text-white font-bold h-10 px-6 rounded-xl border-none shadow-lg shadow-blue-100 gap-2">
            <FileDown className="w-4 h-4" /> Export Records
          </Button>
        </div>
      </div>

      <main className="p-8 max-w-[1600px] mx-auto w-full grid grid-cols-1 lg:grid-cols-4 gap-10">
        <div className="lg:col-span-1 space-y-8">
          <div className="space-y-4">
            <h3 className="text-[12px] font-black text-gray-400 uppercase tracking-widest">Patient</h3>
            <div className="space-y-3">
              <FamilySidebarCard name={displayName} role="Primary Patient" active initials={getInitials(displayName)} color="bg-green-500" />
            </div>
          </div>

          <Card className="border-none shadow-sm rounded-[32px] bg-white">
            <CardContent className="p-8 space-y-6">
              <h3 className="text-[12px] font-black text-gray-400 uppercase tracking-widest">Overview</h3>
              <div className="space-y-4">
                <StatRow label="Active Medications" value={String(medCount)} />
                <StatRow label="Known Allergies" value={String(allergies.length)} />
                <StatRow label="Conditions" value={String(conditions.length)} />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-3 space-y-8">
          <Card className="border-none shadow-xl shadow-blue-100/50 rounded-[32px] overflow-hidden bg-[#3B82F6] text-white">
            <CardContent className="p-10 space-y-8">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-6">
                  <div className="w-20 h-20 rounded-3xl bg-white/20 flex items-center justify-center text-white backdrop-blur-md border border-white/30">
                    <User className="w-10 h-10" />
                  </div>
                  <div className="space-y-1">
                    <h2 className="text-[28px] font-black tracking-tight">{displayName}</h2>
                    <p className="text-[14px] font-medium opacity-90">
                      Primary Patient • {getAge(patient.dateOfBirth)} • {patient.gender || "—"}
                    </p>
                    {patient.bloodGroup && (
                      <p className="text-[12px] font-bold opacity-75 uppercase tracking-widest">Blood Type: {patient.bloodGroup}</p>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-[11px] font-black opacity-70 uppercase tracking-tight">
                    Last updated: {latestVitals?.recordedAt ? formatDate(String(latestVitals.recordedAt)) : "—"}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-5 gap-6 pt-6 border-t border-white/20">
                <HeroVital
                  label="BP"
                  value={
                    latestVitals?.bloodPressure?.systolic != null && latestVitals?.bloodPressure?.diastolic != null
                      ? `${latestVitals.bloodPressure.systolic}/${latestVitals.bloodPressure.diastolic}`
                      : "—"
                  }
                  icon={<Activity className="w-4 h-4" />}
                />
                <HeroVital
                  label="HR"
                  value={latestVitals?.heartRate != null ? `${latestVitals.heartRate} bpm` : "—"}
                  icon={<Heart className="w-4 h-4" />}
                />
                <HeroVital
                  label="Temp"
                  value={latestVitals?.temperature != null ? `${latestVitals.temperature} °C` : "—"}
                  icon={<Thermometer className="w-4 h-4" />}
                />
                <HeroVital
                  label="Weight"
                  value={latestVitals?.weight != null ? `${latestVitals.weight} kg` : "—"}
                  icon={<Weight className="w-4 h-4" />}
                />
                <HeroVital
                  label="Height"
                  value={latestVitals?.height != null ? `${latestVitals.height} cm` : "—"}
                  icon={<Ruler className="w-4 h-4" />}
                />
              </div>
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card className="border-none shadow-sm rounded-[32px] overflow-hidden">
              <Accordion type="single" collapsible defaultValue="allergies">
                <AccordionItem value="allergies" className="border-none">
                  <AccordionTrigger className="px-8 py-6 hover:no-underline hover:bg-gray-50/50 bg-red-50/30">
                    <div className="flex items-center gap-3">
                      <AlertCircle className="w-5 h-5 text-red-500" />
                      <span className="text-[15px] font-black text-gray-900 tracking-tight">Allergies ({allergies.length})</span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="p-8 pt-0 bg-red-50/30">
                    {allergies.length === 0 ? (
                      <div className="p-6 bg-white border border-red-100 rounded-[24px] text-center text-gray-500 font-medium">
                        No known allergies
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {allergies.map((a: string, i: number) => (
                          <div
                            key={i}
                            className="p-6 bg-white border border-red-100 rounded-[24px] flex items-center justify-between shadow-sm"
                          >
                            <p className="text-[15px] font-black text-gray-900">{a}</p>
                            <Badge className="bg-red-500 text-white border-none px-4 py-1.5 rounded-lg font-black text-[10px] uppercase tracking-widest">
                              Allergy
                            </Badge>
                          </div>
                        ))}
                      </div>
                    )}
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </Card>

            <Card className="border-none shadow-sm rounded-[32px] overflow-hidden">
              <Accordion type="single" collapsible defaultValue="conditions">
                <AccordionItem value="conditions" className="border-none">
                  <AccordionTrigger className="px-8 py-6 hover:no-underline hover:bg-gray-50/50">
                    <div className="flex items-center gap-3">
                      <ClipboardList className="w-5 h-5 text-blue-500" />
                      <span className="text-[15px] font-black text-gray-900 tracking-tight">Medical Conditions ({conditions.length})</span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="p-8 pt-0">
                    {conditions.length === 0 ? (
                      <div className="p-6 bg-gray-50/50 border border-gray-100 rounded-[24px] text-center text-gray-500 font-medium">
                        No recorded conditions
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {conditions.map((c: MedicalHistoryItem, i: number) => (
                          <div
                            key={i}
                            className="p-6 bg-gray-50/50 border border-gray-100 rounded-[24px] flex items-center justify-between"
                          >
                            <div className="space-y-1">
                              <p className="text-[15px] font-black text-gray-900">{c.condition}</p>
                              {c.diagnosisDate && (
                                <p className="text-[11px] text-gray-400 font-bold uppercase tracking-tight">
                                  Diagnosed: {formatDate(String(c.diagnosisDate))}
                                </p>
                              )}
                            </div>
                            {c.status && (
                              <Badge
                                className={cn(
                                  "px-4 py-1.5 rounded-lg font-black text-[10px] uppercase tracking-widest",
                                  c.status === "resolved" ? "bg-green-100 text-green-600" : "bg-red-100 text-red-600"
                                )}
                              >
                                {c.status}
                              </Badge>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </Card>

            <RecordsAccordionSection
              title={`Current Medications (${medCount})`}
              icon={<Pill className="w-5 h-5 text-purple-500" />}
              content={
                prescriptions.length === 0 ? (
                  <p className="text-[13px] font-bold text-gray-400 uppercase tracking-widest">No prescriptions on file</p>
                ) : (
                  <div className="space-y-3">
                    {prescriptions.map((pr: PrescriptionRx) => (
                      <div key={pr._id} className="p-6 bg-gray-50/50 border border-gray-100 rounded-[24px] space-y-2">
                        <p className="text-[11px] text-gray-400 font-bold uppercase tracking-tight">
                          {formatDate(pr.createdAt)} • {pr.doctor ? `Dr. ${[pr.doctor.firstName, pr.doctor.lastName].filter(Boolean).join(" ")}` : ""}
                        </p>
                        {(pr.medications || []).map((m: { name?: string; dosage?: string; frequency?: string; duration?: string }, i: number) => (
                          <div key={i} className="flex flex-wrap gap-x-4 gap-y-1 text-[13px] font-bold text-gray-900">
                            <span>{m.name}</span>
                            {m.dosage && <span className="text-gray-500">{m.dosage}</span>}
                            {m.frequency && <span className="text-gray-500">{m.frequency}</span>}
                            {m.duration && <span className="text-gray-500">{m.duration}</span>}
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                )
              }
            />

            <RecordsAccordionSection
              title="Vaccination History"
              icon={<CheckCircle2 className="w-5 h-5 text-teal-500" />}
              content={<p className="text-[13px] font-bold text-gray-400 uppercase tracking-widest">No vaccination records available</p>}
            />

            <RecordsAccordionSection
              title="Recent Lab Results"
              icon={<Activity className="w-5 h-5 text-orange-500" />}
              content={<p className="text-[13px] font-bold text-gray-400 uppercase tracking-widest">No lab results available</p>}
            />

            <RecordsAccordionSection
              title={`Recent Visits (${appointments.length})`}
              icon={<Calendar className="w-5 h-5 text-indigo-500" />}
              content={
                appointments.length === 0 ? (
                  <p className="text-[13px] font-bold text-gray-400 uppercase tracking-widest">No appointments on file</p>
                ) : (
                  <div className="space-y-3">
                    {appointments
                      .sort((a: AppointmentItem, b: AppointmentItem) => new Date(b.appointmentDate || 0).getTime() - new Date(a.appointmentDate || 0).getTime())
                      .slice(0, 12)
                      .map((apt: AppointmentItem) => (
                        <div
                          key={apt._id}
                          className="p-6 bg-gray-50/50 border border-gray-100 rounded-[24px] flex items-center justify-between"
                        >
                          <div>
                            <p className="text-[15px] font-black text-gray-900">
                              {formatDate(apt.appointmentDate)} {apt.appointmentTime ? `• ${apt.appointmentTime}` : ""}
                            </p>
                            <p className="text-[11px] text-gray-400 font-bold uppercase tracking-tight">{apt.status || "—"}</p>
                          </div>
                          <Badge variant="outline" className="rounded-lg font-bold">
                            {apt.status || "—"}
                          </Badge>
                        </div>
                      ))}
                  </div>
                )
              }
            />
          </div>
        </div>
      </main>
    </div>
  )
}

function FamilySidebarCard({
  name,
  role,
  active,
  initials,
  color,
}: {
  name: string
  role: string
  active?: boolean
  initials: string
  color: string
}) {
  return (
    <div
      className={cn(
        "p-4 rounded-2xl border flex items-center gap-4 transition-all cursor-pointer group",
        active ? "bg-white border-gray-200 shadow-md ring-1 ring-gray-100" : "bg-white border-transparent hover:bg-gray-50"
      )}
    >
      <div className={cn("w-10 h-10 rounded-full flex items-center justify-center text-white text-[12px] font-black", color)}>
        {initials}
      </div>
      <div>
        <p className="text-[14px] font-black text-gray-900 tracking-tight transition-colors group-hover:text-primary">{name}</p>
        <p className="text-[11px] text-gray-400 font-bold uppercase tracking-tight">{role}</p>
      </div>
    </div>
  )
}

function StatRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-[13px] font-bold text-gray-500">{label}</span>
      <span className="text-[14px] font-black text-gray-900">{value}</span>
    </div>
  )
}

function HeroVital({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 opacity-70">
        {icon}
        <span className="text-[11px] font-black uppercase tracking-widest">{label}</span>
      </div>
      <p className="text-[18px] font-black tracking-tight">{value}</p>
    </div>
  )
}

function RecordsAccordionSection({
  title,
  icon,
  content,
}: {
  title: string
  icon: React.ReactNode
  content: React.ReactNode
}) {
  return (
    <Card className="border-none shadow-sm rounded-[32px] overflow-hidden">
      <Accordion type="single" collapsible>
        <AccordionItem value="section" className="border-none">
          <AccordionTrigger className="px-8 py-6 hover:no-underline hover:bg-gray-50/50">
            <div className="flex items-center gap-3">
              {icon}
              <span className="text-[15px] font-black text-gray-900 tracking-tight">{title}</span>
            </div>
          </AccordionTrigger>
          <AccordionContent className="px-8 pb-8">
            <div className="flex flex-col items-center justify-center py-10 bg-gray-50/50 rounded-3xl border border-dashed border-gray-200 min-h-[80px]">
              {content}
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </Card>
  )
}
