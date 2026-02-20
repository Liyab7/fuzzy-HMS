"use client"

import * as React from "react"
import { 
  Search, Plus, Pill, Clock, Edit3, Trash2, 
  Info, CheckCircle2, Calendar,
  Filter, User,
  ShieldCheck, X
} from "lucide-react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"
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
import { cn } from "@/lib/utils"
import { api } from "@/lib/api"

interface MedItem {
  name?: string
  dosage?: string
  frequency?: string
  duration?: string
}

interface PrescriptionRow {
  _id?: string
  patient?: { _id?: string; firstName?: string; lastName?: string }
  medications?: MedItem[]
  status?: string
  notes?: string
  createdAt?: string
  dispensedAt?: string
}

interface PatientRow {
  _id?: string
  firstName?: string
  lastName?: string
}

export default function PrescriptionsPage() {
  const [isModalOpen, setIsModalOpen] = React.useState(false)
  const [stats, setStats] = React.useState<{ pendingPrescriptions?: number }>({})
  const [activeTab, setActiveTab] = React.useState("all")
  const [patients, setPatients] = React.useState<PatientRow[]>([])
  const [patientId, setPatientId] = React.useState("")
  const [medName, setMedName] = React.useState("")
  const [medDosage, setMedDosage] = React.useState("")
  const [medQuantity, setMedQuantity] = React.useState("")
  const [medInstructions, setMedInstructions] = React.useState("")
  const [notes, setNotes] = React.useState("")
  const [submitting, setSubmitting] = React.useState(false)

  React.useEffect(() => {
    api.get<{ pendingPrescriptions?: number }>("/dashboard/stats").then((r) => setStats(r.data || {})).catch(() => {})
  }, [])

  const [allPrescriptions, setAllPrescriptions] = React.useState<PrescriptionRow[]>([])

  React.useEffect(() => {
    api.get<PrescriptionRow[]>("/prescriptions")
      .then((r) => setAllPrescriptions(Array.isArray(r.data) ? r.data : []))
      .catch(() => setAllPrescriptions([]))
  }, [])

  React.useEffect(() => {
    if (isModalOpen) {
      api.get<{ patients?: PatientRow[] }>("/patients?limit=100")
        .then((r) => setPatients(Array.isArray(r.data?.patients) ? r.data.patients : []))
        .catch(() => setPatients([]))
    }
  }, [isModalOpen])

  const handleCreatePrescription = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!patientId || !medName.trim() || !medDosage.trim()) return
    setSubmitting(true)
    try {
      await api.post("/prescriptions", {
        patientId,
        medications: [{ name: medName.trim(), dosage: medDosage.trim(), frequency: "as directed", duration: medQuantity.trim() || "—", instructions: medInstructions.trim() || undefined }],
        notes: notes.trim() || undefined,
      })
      setPatientId("")
      setMedName("")
      setMedDosage("")
      setMedQuantity("")
      setMedInstructions("")
      setNotes("")
      setIsModalOpen(false)
      api.get<PrescriptionRow[]>("/prescriptions")
        .then((r) => setAllPrescriptions(Array.isArray(r.data) ? r.data : []))
        .catch(() => {})
    } catch {} finally { setSubmitting(false) }
  }

  const counts = React.useMemo(() => {
    const all = allPrescriptions.length
    const pending = allPrescriptions.filter((p) => p.status === "pending").length
    const active = allPrescriptions.filter((p) => p.status === "dispensed" || p.status === "partially-dispensed").length
    const completed = allPrescriptions.filter((p) => p.status === "completed").length
    return { all, pending, active, completed }
  }, [allPrescriptions])

  const prescriptions = React.useMemo(() => {
    if (activeTab === "all") return allPrescriptions
    if (activeTab === "pending") return allPrescriptions.filter((p) => p.status === "pending")
    if (activeTab === "active") return allPrescriptions.filter((p) => p.status === "dispensed" || p.status === "partially-dispensed")
    return allPrescriptions.filter((p) => p.status === "completed")
  }, [allPrescriptions, activeTab])

  return (
    <div className="flex flex-col min-h-screen bg-[#F8FAFC]">
      {/* Header */}
      <div className="flex items-center justify-between px-8 py-8 bg-white border-b border-border/40 sticky top-0 z-20">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight leading-none">Prescription Management</h1>
          <p className="text-[14px] font-medium text-gray-400 mt-2">Create and manage patient prescriptions</p>
        </div>
        <Button 
          onClick={() => setIsModalOpen(true)}
          className="bg-[#3B82F6] hover:bg-blue-600 text-white font-black h-11 px-8 rounded-xl border-none shadow-lg shadow-blue-100 gap-2"
        >
          <Plus className="w-5 h-5" /> New Prescription
        </Button>
      </div>

      <main className="p-8 max-w-[1400px] mx-auto w-full space-y-8">
        {/* Filters & Search */}
        <div className="flex items-center justify-between gap-6 flex-wrap">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-fit">
            <TabsList className="bg-gray-100/50 p-1 rounded-2xl border-none h-auto">
              <PrescriptionTabTrigger value="all" label="All Prescriptions" count={counts.all} />
              <PrescriptionTabTrigger value="active" label="Active" count={counts.active} />
              <PrescriptionTabTrigger value="pending" label="Pending" count={counts.pending} />
              <PrescriptionTabTrigger value="expired" label="Completed" count={counts.completed} />
            </TabsList>
          </Tabs>

          <div className="flex items-center gap-3 flex-1 min-w-[300px] max-w-md">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input 
                placeholder="Search Prescriptions" 
                className="pl-11 h-12 bg-white border-gray-100 rounded-xl font-medium focus-visible:ring-primary/20 shadow-sm"
              />
            </div>
            <Button variant="outline" size="icon" className="h-12 w-12 rounded-xl border-gray-100">
              <Filter className="w-5 h-5 text-gray-400" />
            </Button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <PrescriptionStatCard label="Total Prescribed" value={String(prescriptions.length)} subValue="Loaded" />
          <PrescriptionStatCard label="Active" value={String(counts.active)} subValue="Dispensed" />
          <PrescriptionStatCard label="Pending" value={String(counts.pending)} subValue="Awaiting pharmacy" />
          <PrescriptionStatCard label="Completed" value={String(counts.completed)} subValue="Fulfilled" />
        </div>

        {/* Prescription List */}
        <div className="space-y-6">
           {prescriptions.length === 0 && (
             <div className="py-16 text-center text-gray-500">No prescriptions found</div>
           )}
           {prescriptions.map((rx) => {
             const med = rx.medications?.[0]
             const patientName = rx.patient ? [rx.patient.firstName, rx.patient.lastName].filter(Boolean).join(" ") : "—"
             const patientId = rx.patient?._id ? String(rx.patient._id).slice(-8) : "—"
             const status: "Active" | "Expired" = rx.status === "completed" ? "Expired" : "Active"
             const orderStatus = rx.status === "pending" ? "Not Ordered" : "Dispensed"
             const dispensedDate = rx.dispensedAt ? new Date(rx.dispensedAt).toLocaleDateString() : undefined
             return (
               <PrescriptionCard 
                 key={rx._id}
                 medication={med?.name || "—"} 
                 status={status} 
                 patient={patientName}
                 patientId={patientId}
                 dosage={med?.dosage || "—"}
                 quantity={med?.duration || "—"}
                 refills="—"
                 diagnosis={rx.notes || "—"}
                 prescribed={rx.createdAt ? new Date(rx.createdAt).toLocaleDateString() : "—"}
                 expires="—"
                 orderStatus={orderStatus}
                 showAlert={rx.status === "pending"}
                 dispensedDate={dispensedDate}
               />
             )
           })}
        </div>
      </main>

      {/* New Prescription Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent showCloseButton={false} className="max-w-2xl p-0 overflow-hidden border-none rounded-[40px] shadow-2xl bg-white max-h-[95vh] flex flex-col">
          <DialogHeader className="p-8 pb-4 flex flex-row items-center justify-between shrink-0">
             <div>
                <DialogTitle className="text-xl font-black text-gray-900 tracking-tight leading-none">New Prescription</DialogTitle>
                <p className="text-[13px] text-gray-400 font-bold mt-2">Fill in the prescription details</p>
             </div>
             <Button 
               variant="ghost" 
               size="icon" 
               className="rounded-full h-10 w-10 text-gray-400 hover:bg-gray-50"
               onClick={() => setIsModalOpen(false)}
             >
                <X className="w-6 h-6" />
             </Button>
          </DialogHeader>

          <form id="prescription-form" onSubmit={handleCreatePrescription} className="flex-1 overflow-y-auto p-10 pt-4 space-y-10 custom-scrollbar flex flex-col">
             {/* Patient Information */}
             <div className="space-y-6">
                <div className="flex items-center gap-2 border-l-4 border-green-500 pl-4">
                   <User className="w-5 h-5 text-green-500" />
                   <h3 className="text-[13px] font-black text-gray-900 uppercase tracking-widest">Patient Information</h3>
                </div>
                <div className="space-y-2">
                   <Label className="text-[11px] font-black text-gray-400 uppercase tracking-widest text-xs">Patient *</Label>
                   <Select value={patientId} onValueChange={setPatientId}>
                     <SelectTrigger className="h-14 bg-gray-50 border-none rounded-2xl font-bold px-5">
                       <SelectValue placeholder="Select patient" />
                     </SelectTrigger>
                     <SelectContent>
                       {patients.map((p) => (
                         <SelectItem key={p._id} value={p._id!}>
                           {[p.firstName, p.lastName].filter(Boolean).join(" ")} ({String(p._id).slice(-8)})
                         </SelectItem>
                       ))}
                     </SelectContent>
                   </Select>
                </div>
             </div>

             {/* Medication Details */}
             <div className="space-y-6">
                <div className="flex items-center gap-2 border-l-4 border-green-500 pl-4">
                   <Pill className="w-5 h-5 text-green-500" />
                   <h3 className="text-[13px] font-black text-gray-900 uppercase tracking-widest">Medication Details</h3>
                </div>
                
                <div className="space-y-6">
                   <div className="space-y-2">
                      <Label className="text-[11px] font-black text-gray-400 uppercase tracking-widest text-xs">Medication Name *</Label>
                      <Input value={medName} onChange={(e) => setMedName(e.target.value)} placeholder="e.g. Lisinopril 10mg" className="h-14 bg-gray-50 border-none rounded-2xl font-bold px-5" />
                   </div>
                   
                   <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-2">
                         <Label className="text-[11px] font-black text-gray-400 uppercase tracking-widest text-xs">Dosage *</Label>
                         <Input value={medDosage} onChange={(e) => setMedDosage(e.target.value)} placeholder="e.g. 1 tablet daily" className="h-14 bg-gray-50 border-none rounded-2xl font-bold px-5" />
                      </div>
                      <div className="space-y-2">
                         <Label className="text-[11px] font-black text-gray-400 uppercase tracking-widest text-xs">Duration / Quantity</Label>
                         <Input value={medQuantity} onChange={(e) => setMedQuantity(e.target.value)} placeholder="e.g. 30 days" className="h-14 bg-gray-50 border-none rounded-2xl font-bold px-5" />
                      </div>
                   </div>

                   <div className="space-y-2">
                      <Label className="text-[11px] font-black text-gray-400 uppercase tracking-widest text-xs">Diagnosis / Notes</Label>
                      <Input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g. Hypertension" className="h-14 bg-gray-50 border-none rounded-2xl font-bold px-5" />
                   </div>

                   <div className="space-y-2">
                      <Label className="text-[11px] font-black text-gray-400 uppercase tracking-widest text-xs">Instructions</Label>
                      <Textarea 
                        value={medInstructions}
                        onChange={(e) => setMedInstructions(e.target.value)}
                        placeholder="e.g. take with food in the morning. Do not skip doses." 
                        className="min-h-[120px] bg-gray-50 border-none rounded-3xl p-8 text-[14px] focus-visible:ring-primary/20 shadow-sm leading-relaxed"
                      />
                   </div>
                </div>
             </div>

             <div className="flex items-center gap-4 p-6 bg-gray-50 rounded-2xl">
                <Checkbox id="assign-pharmacy" className="w-5 h-5 rounded-md border-gray-200" />
                <Label htmlFor="assign-pharmacy" className="text-[14px] font-black text-gray-900 tracking-tight">Assign Pharmacy</Label>
             </div>

             {/* Security Tips */}
             <div className="bg-[#F0F9FF] border border-[#E0F2FE] p-8 rounded-[32px] space-y-4">
                <div className="flex items-center gap-3">
                   <ShieldCheck className="w-6 h-6 text-[#0EA5E9]" />
                   <h4 className="text-[15px] font-black text-[#0369A1] tracking-tight leading-none">Security Tips</h4>
                </div>
                <ul className="space-y-3">
                   <li className="flex gap-3 text-[13px] text-[#0369A1] font-medium leading-relaxed">
                      <div className="w-1.5 h-1.5 rounded-full bg-[#0EA5E9] mt-1.5 shrink-0" />
                      Verify patient allergies before prescribing
                   </li>
                   <li className="flex gap-3 text-[13px] text-[#0369A1] font-medium leading-relaxed">
                      <div className="w-1.5 h-1.5 rounded-full bg-[#0EA5E9] mt-1.5 shrink-0" />
                      Check for drug interactions with existing medications
                   </li>
                   <li className="flex gap-3 text-[13px] text-[#0369A1] font-medium leading-relaxed">
                      <div className="w-1.5 h-1.5 rounded-full bg-[#0EA5E9] mt-1.5 shrink-0" />
                      Ensure dosage is appropriate for patient age and weight
                   </li>
                   <li className="flex gap-3 text-[13px] text-[#0369A1] font-medium leading-relaxed">
                      <div className="w-1.5 h-1.5 rounded-full bg-[#0EA5E9] mt-1.5 shrink-0" />
                      Prescription will be sent electronically to the selected patient
                   </li>
                </ul>
             </div>
          </form>

          <DialogFooter className="p-8 bg-gray-50/50 flex sm:justify-end items-center gap-4 shrink-0 border-t border-gray-50">
             <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)} className="h-14 px-10 rounded-2xl font-black text-[14px] text-gray-400 border-gray-200 hover:bg-gray-100 bg-white min-w-[150px]">
                Cancel
             </Button>
             <Button 
                type="submit"
                form="prescription-form"
                disabled={submitting || !patientId || !medName.trim() || !medDosage.trim()}
                className="h-14 px-12 bg-[#22C55E] hover:bg-green-600 text-white font-black rounded-2xl text-[15px] shadow-lg shadow-green-100 min-w-[200px] disabled:opacity-50"
             >
                {submitting ? "Creating…" : "Create Prescription"}
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function PrescriptionTabTrigger({ value, label, count }: { value: string, label: string, count: number }) {
  return (
    <TabsTrigger 
      value={value} 
      className="rounded-xl px-6 py-2.5 font-bold text-[13px] data-[state=active]:bg-green-500 data-[state=active]:text-white shadow-none transition-all"
    >
      {label} ({count})
    </TabsTrigger>
  )
}

function PrescriptionStatCard({ label, value, subValue }: { label: string, value: string, subValue: string }) {
  return (
    <Card className="border border-border/40 shadow-none rounded-[28px] p-6 bg-white flex flex-col gap-3">
       <p className="text-[11px] font-black text-gray-400 uppercase tracking-widest">{label}</p>
       <div className="flex items-baseline gap-2">
          <span className="text-[28px] font-black text-gray-900 tracking-tighter leading-none">{value}</span>
          <span className="text-[12px] font-bold text-gray-400">{subValue}</span>
       </div>
    </Card>
  )
}

function PrescriptionCard({ 
  medication, status, patient, patientId, dosage, quantity, 
  refills, diagnosis, prescribed, expires, orderStatus, 
  showAlert, dispensedDate 
}: { 
  medication: string, status: "Active" | "Expired", patient: string, patientId: string, 
  dosage: string, quantity: string, refills: string, diagnosis: string, 
  prescribed: string, expires: string, orderStatus: string, 
  showAlert?: boolean, dispensedDate?: string 
}) {
  return (
    <div className="bg-white border border-border/40 rounded-[32px] overflow-hidden shadow-sm flex flex-col transition-all hover:border-primary/20">
       <div className="p-8 space-y-8">
          <div className="flex items-center justify-between">
             <div className="flex items-center gap-4">
                <div className={cn(
                  "w-12 h-12 rounded-2xl flex items-center justify-center",
                  status === "Active" ? "bg-green-50 text-green-500" : "bg-red-50 text-red-500"
                )}>
                   <Pill className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                   <div className="flex items-center gap-3">
                      <h3 className="text-[18px] font-black text-gray-900 tracking-tight">{medication}</h3>
                      <Badge className={cn(
                        "border-none rounded-md px-2 py-0.5 text-[10px] font-black uppercase tracking-widest",
                        status === "Active" ? "bg-green-50 text-green-600" : "bg-red-50 text-red-600"
                      )}>{status}</Badge>
                   </div>
                   <div className="flex items-center gap-3">
                      <p className="text-[12px] font-black text-gray-400 tracking-tighter uppercase">{patientId}</p>
                      <div className="w-1 h-1 rounded-full bg-gray-200" />
                      <div className="flex items-center gap-1.5 text-gray-900 font-bold text-[12px]">
                         <User className="w-3.5 h-3.5 text-gray-400" />
                         <span>{patient} • {patientId}</span>
                      </div>
                   </div>
                </div>
             </div>

             <div className="flex items-center gap-8">
                <Badge className={cn(
                   "font-black text-[10px] uppercase tracking-widest px-4 py-1.5 rounded-lg border-none",
                   orderStatus === "Not Ordered" ? "bg-red-50 text-red-500" : "bg-green-50 text-green-500"
                )}>
                   {orderStatus}
                </Badge>
                <div className="flex items-center gap-2">
                   <Button variant="ghost" size="icon" className="h-10 w-10 text-gray-400 hover:text-primary rounded-xl hover:bg-gray-50">
                      <Trash2 className="w-5 h-5" />
                   </Button>
                   <Button variant="ghost" size="icon" className="h-10 w-10 text-gray-400 hover:text-primary rounded-xl hover:bg-gray-50">
                      <Edit3 className="w-5 h-5" />
                   </Button>
                </div>
             </div>
          </div>

          <div className="grid grid-cols-4 gap-8">
             <PrescriptionDetail label="Dosage" value={dosage} />
             <PrescriptionDetail label="Quantity" value={quantity} />
             <PrescriptionDetail label="Refills" value={refills} />
             <PrescriptionDetail label="Diagnosis" value={diagnosis} />
          </div>

          <div className="flex flex-wrap items-center gap-10 pt-4 border-t border-gray-50">
             <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-gray-400" />
                <span className="text-[12px] font-bold text-gray-400">Prescribed: <span className="text-gray-900">{prescribed}</span></span>
             </div>
             <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-gray-400" />
                <span className="text-[12px] font-bold text-gray-400">Expires: <span className="text-gray-900">{expires}</span></span>
             </div>
             {dispensedDate && (
                <div className="flex items-center gap-2 text-green-600">
                   <CheckCircle2 className="w-4 h-4" />
                   <span className="text-[12px] font-bold">Dispensed: {dispensedDate}</span>
                </div>
             )}
          </div>
       </div>

       {showAlert && (
          <div className="px-8 py-4 bg-orange-50/50 border-t border-orange-100 flex items-center justify-between">
             <div className="flex items-center gap-3">
                <Info className="w-5 h-5 text-orange-500" />
                <div>
                   <p className="text-[13px] font-black text-orange-900 leading-none">Patient has not ordered this prescription</p>
                   <p className="text-[11px] text-orange-600 font-bold mt-1 uppercase tracking-tight">Consider following up with the patient to ensure medication is adhered</p>
                </div>
             </div>
             <Button className="bg-[#F97316] hover:bg-orange-600 text-white font-black h-10 px-6 rounded-xl border-none shadow-lg shadow-orange-100 text-[12px] transition-all active:scale-[0.98]">
                Send Reminder
             </Button>
          </div>
       )}
    </div>
  )
}

function PrescriptionDetail({ label, value }: { label: string, value: string }) {
  return (
    <div className="space-y-1">
       <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest leading-none">{label}</p>
       <p className="text-[14px] font-black text-gray-900 tracking-tight">{value}</p>
    </div>
  )
}
