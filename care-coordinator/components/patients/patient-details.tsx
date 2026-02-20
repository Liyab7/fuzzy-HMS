"use client"

import * as React from "react"
import { ChevronLeft, User, Calendar, Pill, Users, Phone, Mail, MapPin, Activity, Thermometer, Scale, Ruler, Heart } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { api } from "@/lib/api"

interface VitalSign {
  bloodPressure?: { systolic?: number; diastolic?: number }
  heartRate?: number
  temperature?: number
  weight?: number
  height?: number
  bmi?: number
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
  pvid?: string
  user?: { _id?: string; firstName?: string; lastName?: string; email?: string; phone?: string }
  firstName?: string
  lastName?: string
  phone?: string
  email?: string
  dateOfBirth?: string
  gender?: string
  bloodGroup?: string
  address?: { street?: string; city?: string; state?: string; country?: string }
  allergies?: string[]
  vitalSigns?: VitalSign[]
  medicalHistory?: MedicalHistoryItem[]
  familyDoctor?: { firstName?: string; lastName?: string; email?: string; phone?: string }
}

interface PatientDetailsProps {
  patient: any
  onBack: () => void
}

function getAge(dob?: string) {
  if (!dob) return "—"
  const birth = new Date(dob)
  const now = new Date()
  return `${Math.floor((now.getTime() - birth.getTime()) / (365.25 * 24 * 60 * 60 * 1000))} years`
}

function formatAddress(addr?: { street?: string; city?: string; state?: string; country?: string }) {
  if (!addr) return "—"
  const parts = [addr.street, addr.city, addr.state, addr.country].filter(Boolean)
  return parts.length ? parts.join(", ") : "—"

}

function formatRelativeDate(d: Date) {
  const now = new Date()
  const diff = Math.floor((now.getTime() - d.getTime()) / (24 * 60 * 60 * 1000))
  if (diff === 0) return "Today"
  if (diff === 1) return "Yesterday"
  if (diff < 7) return `${diff} days ago`
  return d.toLocaleDateString("en-GB", { month: "short", day: "numeric", year: "numeric" })
}

export function PatientDetails({ patient, onBack }: PatientDetailsProps) {
  const [fullPatient, setFullPatient] = React.useState<FullPatient | null>(null)
  const [prescriptions, setPrescriptions] = React.useState<PrescriptionRx[]>([])
  const [appointments, setAppointments] = React.useState<AppointmentItem[]>([])
  const [loading, setLoading] = React.useState(true)

  const patientId = patient?._id || patient?.id

  React.useEffect(() => {
    if (!patientId) {
      setLoading(false)
      return
    }
    setLoading(true)
    api.get<FullPatient>(`/patients/${patientId}`)
      .then((r) => r.data)
      .then((fp) => {
        setFullPatient(fp || null)
        const userId = fp?.user?._id
        const promises: Promise<unknown>[] = []
        if (userId) {
          promises.push(
            api.get<PrescriptionRx[]>(`/prescriptions/patient/${userId}`)
              .then((r) => setPrescriptions(Array.isArray(r.data) ? r.data : []))
              .catch(() => setPrescriptions([]))
          )
          promises.push(
            api.get<AppointmentItem[]>(`/appointments/patient/${userId}`)
              .then((r) => setAppointments(Array.isArray(r.data) ? r.data : []))
              .catch(() => setAppointments([]))
          )
          Promise.all(promises).finally(() => setLoading(false))
        } else {
          setPrescriptions([])
          setAppointments([])
          setLoading(false)
        }
      })
      .catch(() => {
        setFullPatient(null)
        setLoading(false)
      })
  }, [patientId])

  const fp = fullPatient
  const name = fp ? [fp.user?.firstName, fp.user?.lastName].filter(Boolean).join(" ") || [fp.firstName, fp.lastName].filter(Boolean).join(" ") || patient?.name || "—" : patient?.name || "—"
  const displayId = fp?.pvid || patient?.id || patient?._id || "—"
  const phone = fp?.user?.phone || fp?.phone || patient?.phone || "—"
  const email = fp?.user?.email || fp?.email || patient?.email || "—"
  const age = getAge(fp?.dateOfBirth)
  const gender = fp?.gender || patient?.gender || "—"
  const bloodGroup = fp?.bloodGroup || "—"
  const address = formatAddress(fp?.address)
  const allergies = fp?.allergies || []
  const latestVital = fp?.vitalSigns && fp.vitalSigns.length > 0 ? fp.vitalSigns[fp.vitalSigns.length - 1] : null
  const history = fp?.medicalHistory || []
  const familyDoctor = fp?.familyDoctor

  const completedApts = appointments.filter((a) => a.status === "completed")
  const lastVisitApt = completedApts.sort((a, b) => (new Date(b.appointmentDate || 0).getTime() - new Date(a.appointmentDate || 0).getTime()))[0]
  const lastVisit = lastVisitApt?.appointmentDate
    ? formatRelativeDate(new Date(lastVisitApt.appointmentDate))
    : patient?.lastVisit || "—"

  const today = new Date().toISOString().slice(0, 10)
  const upcomingApts = appointments
    .filter((a) => (a.status === "pending" || a.status === "confirmed") && (a.appointmentDate || "").slice(0, 10) >= today)
  const nextApt = upcomingApts.sort((a, b) => (new Date(a.appointmentDate || 0).getTime() - new Date(b.appointmentDate || 0).getTime()))[0]
  const nextAppointment = nextApt?.appointmentDate
    ? `${new Date(nextApt.appointmentDate).toLocaleDateString("en-GB", { month: "short", day: "numeric" })}${nextApt.appointmentTime ? `, ${nextApt.appointmentTime}` : ""}`
    : "—"

  if (loading && !fullPatient) {
    return (
      <div className="flex items-center justify-center py-24 text-muted-foreground">Loading…</div>
    )
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-left-4 duration-300">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={onBack} className="rounded-xl hover:bg-muted/50">
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <div className="flex items-center gap-6">
            <Avatar className="h-16 w-16 border-4 border-white shadow-xl rounded-2xl">
              <AvatarFallback className="bg-blue-100 text-blue-600 rounded-2xl">
                <User className="w-8 h-8" />
              </AvatarFallback>
            </Avatar>
            <div>
              <div className="flex items-center gap-3">
                <h2 className="text-2xl font-black text-foreground">{name}</h2>
                <Badge className="bg-green-100 text-green-600 border-none shadow-none font-black text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-lg">
                  {patient?.status || "Active"}
                </Badge>
              </div>
              <div className="flex items-center gap-4 mt-1">
                <p className="text-sm font-bold text-muted-foreground mr-4">{displayId}</p>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Phone className="w-3.5 h-3.5" />
                  <span className="text-sm font-bold">{phone}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Mail className="w-3.5 h-3.5" />
                  <span className="text-sm font-bold">{email}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Summary Stats */}
      <div className="grid grid-cols-4 gap-6">
        {[
          { label: "Last Visit", value: lastVisit, icon: Calendar },
          { label: "Next Appointment", value: nextAppointment, icon: Calendar },
          { label: "Active Prescriptions", value: String(prescriptions.length), icon: Pill },
          { label: "Family Doctor", value: familyDoctor ? "1" : "0", icon: Users },
        ].map((stat, i) => (
          <Card key={i} className="border border-border/40 shadow-none rounded-2xl bg-white">
            <CardContent className="p-4 space-y-2">
              <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{stat.label}</p>
              <div className="flex items-center justify-between">
                <span className="text-lg font-black">{stat.value}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="bg-transparent border-b border-border/40 w-full justify-start rounded-none h-auto p-0 mb-8">
          <TabsTrigger value="overview" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none font-black text-sm uppercase tracking-wider px-8 py-4 px-12">Overview</TabsTrigger>
          <TabsTrigger value="history" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none font-black text-sm uppercase tracking-wider px-8 py-4 px-12">History</TabsTrigger>
          <TabsTrigger value="prescriptions" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none font-black text-sm uppercase tracking-wider px-8 py-4 px-12">Prescriptions</TabsTrigger>
          <TabsTrigger value="family" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none font-black text-sm uppercase tracking-wider px-8 py-4 px-12">Family</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-0 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
          <div className="grid grid-cols-2 gap-8">
            {/* Personal Info */}
            <Card className="border border-border/40 shadow-none rounded-2xl bg-white">
              <CardContent className="p-6">
                <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-widest border-b border-border/40 pb-2 mb-6">Personal Information</h3>
                <div className="grid grid-cols-2 gap-y-6">
                  <InfoItem label="Full Name" value={name} />
                  <InfoItem label="Patient ID" value={displayId} />
                  <InfoItem label="Age" value={age} />
                  <InfoItem label="Gender" value={gender} />
                  <InfoItem label="Blood Type" value={bloodGroup} />
                  <div className="col-span-2">
                    <InfoItem label="Address" value={address} icon={MapPin} />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Latest Vitals */}
            <Card className="border border-border/40 shadow-none rounded-2xl bg-white">
              <CardContent className="p-6">
                <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-widest border-b border-border/40 pb-2 mb-6">Latest Vitals</h3>
                <div className="grid grid-cols-1 gap-y-4">
                  <VitalItem
                    label="Blood Pressure"
                    value={latestVital?.bloodPressure?.systolic != null && latestVital?.bloodPressure?.diastolic != null
                      ? `${latestVital.bloodPressure.systolic}/${latestVital.bloodPressure.diastolic}`
                      : "—"}
                    unit=""
                    icon={Activity}
                    color="text-red-500"
                  />
                  <VitalItem label="Heart Rate" value={latestVital?.heartRate != null ? String(latestVital.heartRate) : "—"} unit="bpm" icon={Heart} color="text-red-600" />
                  <VitalItem label="Temperature" value={latestVital?.temperature != null ? String(latestVital.temperature) : "—"} unit="°C" icon={Thermometer} color="text-orange-500" />
                  <VitalItem label="Weight" value={latestVital?.weight != null ? String(latestVital.weight) : "—"} unit="kg" icon={Scale} color="text-blue-500" />
                  <VitalItem label="Height" value={latestVital?.height != null ? String(latestVital.height) : "—"} unit="cm" icon={Ruler} color="text-purple-500" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Allergies */}
          <div className="space-y-4">
            <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-widest border-b border-border/40 pb-2">Allergies</h3>
            <div className="flex gap-3 flex-wrap">
              {allergies.length > 0 ? (
                allergies.map((a, i) => (
                  <Badge key={i} variant="outline" className="bg-red-50 text-red-600 border-red-100 px-4 py-2 rounded-xl text-sm font-bold">{a}</Badge>
                ))
              ) : (
                <span className="text-sm text-muted-foreground">None recorded</span>
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="history" className="mt-0 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
          <Card className="border border-border/40 shadow-none rounded-2xl bg-white">
            <CardContent className="p-6">
              <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-widest border-b border-border/40 pb-2 mb-6">Medical History</h3>
              <div className="space-y-6">
                {history.length > 0 ? (
                  history.map((h, i) => (
                    <HistoryItem
                      key={i}
                      title={h.condition || "—"}
                      status={h.status}
                      date={h.diagnosisDate ? new Date(h.diagnosisDate).toLocaleDateString() : "—"}
                      notes={h.notes}
                    />
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground">No medical history recorded</p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        {/* Other tabs placeholders */}
        <TabsContent value="prescriptions" className="mt-0 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
          <Card className="border border-border/40 shadow-none rounded-2xl bg-white overflow-hidden">
            <CardContent className="p-6">
              <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-widest border-b border-border/40 pb-2 mb-6">Active Prescriptions</h3>
              <div className="space-y-6">
                {prescriptions.length > 0 ? (
                  prescriptions.flatMap((rx) =>
                    (rx.medications || []).map((m, i) => (
                      <PrescriptionItem
                        key={`${rx._id}-${i}`}
                        name={m.name || "—"}
                        dosage={`${m.dosage || ""} ${m.frequency || ""} ${m.duration || ""}`.trim() || "—"}
                        date={rx.createdAt ? new Date(rx.createdAt).toLocaleDateString() : "—"}
                        doctor={rx.doctor ? [rx.doctor.firstName, rx.doctor.lastName].filter(Boolean).join(" ") : undefined}
                      />
                    ))
                  )
                ) : (
                  <p className="text-sm text-muted-foreground">No prescriptions recorded</p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="family" className="mt-0 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
          <div className="space-y-4">
            <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-widest border-b border-border/40 pb-2">Family Doctor</h3>
            {familyDoctor ? (
              <Card className="border border-border/40 shadow-none rounded-2xl bg-white overflow-hidden group">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
                        <User className="w-6 h-6" />
                      </div>
                      <div className="space-y-0.5">
                        <h4 className="font-black text-sm text-foreground">
                          Dr. {[familyDoctor.firstName, familyDoctor.lastName].filter(Boolean).join(" ")}
                        </h4>
                        {familyDoctor.email && (
                          <p className="text-[10px] font-medium text-muted-foreground">{familyDoctor.email}</p>
                        )}
                        {familyDoctor.phone && (
                          <p className="text-[10px] font-medium text-muted-foreground">{familyDoctor.phone}</p>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <p className="text-sm text-muted-foreground">No family doctor assigned</p>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}

function InfoItem({ label, value, icon: Icon }: { label: string, value: string, icon?: any }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-2 text-muted-foreground">
        {Icon && <Icon className="w-3.5 h-3.5" />}
        <span className="text-[9px] font-black uppercase tracking-wider">{label}</span>
      </div>
      <p className="text-sm font-bold text-foreground">{value}</p>
    </div>
  )
}

function VitalItem({ label, value, unit, icon: Icon, color }: { label: string, value: string, unit: string, icon: any, color: string }) {
  return (
    <div className="flex items-center justify-between p-3 rounded-xl hover:bg-muted/30 transition-colors">
      <div className="flex items-center gap-3">
        <div className={`w-8 h-8 rounded-lg bg-white flex items-center justify-center border border-border/40 ${color}`}>
          <Icon className="w-4 h-4" />
        </div>
        <span className="text-sm font-bold text-muted-foreground">{label}</span>
      </div>
      <div className="flex items-baseline gap-1">
        <span className="text-sm font-black text-foreground">{value}</span>
        <span className="text-[10px] font-bold text-muted-foreground">{unit}</span>
      </div>
    </div>
  )
}

function HistoryItem({ title, doctor, date, status, notes }: { title: string, doctor?: string, date: string, status?: string, notes?: string }) {
  return (
    <div className="flex items-center justify-between border-b border-border/30 pb-4 last:border-0 last:pb-0">
      <div>
        <h4 className="font-black text-sm text-foreground">{title}</h4>
        {doctor && <p className="text-sm font-bold text-muted-foreground">Doctor: {doctor}</p>}
        {status && <p className="text-sm font-bold text-muted-foreground">Status: {status}</p>}
        {notes && <p className="text-sm text-muted-foreground mt-1">{notes}</p>}
      </div>
      <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{date}</span>
    </div>
  )
}

function PrescriptionItem({ name, dosage, date, doctor }: { name: string, dosage: string, date: string, doctor?: string }) {
  return (
    <div className="flex items-center justify-between border-b border-border/30 pb-4 last:border-0 last:pb-0">
      <div>
        <h4 className="font-black text-sm text-foreground">{name}</h4>
        <p className="text-[10px] font-bold text-muted-foreground">Dosage: {dosage}</p>
        {doctor && <p className="text-[10px] font-bold text-muted-foreground mt-1">Prescribed by: {doctor}</p>}
      </div>
      <div className="text-right">
        <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">Prescribed: {date}</p>
      </div>
    </div>
  )
}
