"use client"

import Image from "next/image"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import React from "react"
import { Search, Bell, User, Trash2, X, Plus, Info, RotateCcw } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { checkAuth, api } from "@/lib/api"

interface PrescriptionMed {
  name: string
  dosage: string
  frequency: string
  duration: string
}

interface PrescriptionRow {
  _id: string
  patient?: { firstName?: string; lastName?: string }
  doctor?: { firstName?: string; lastName?: string }
  createdAt?: string
  status: string
  medications: PrescriptionMed[]
  notes?: string
}

interface StatsData {
  pendingOrders?: number
  dispensedToday?: number
  lowStockCount?: number
  outForDelivery?: number
}

export default function PharmacistDashboard() {
  const router = useRouter()
  const [isAuth, setIsAuth] = useState(false)
  const [activeFilter, setActiveFilter] = useState('new');
  const [isStockOpen, setIsStockOpen] = useState(false);
  const [isAddMedOpen, setIsAddMedOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isWalkInOpen, setIsWalkInOpen] = useState(false);
  const [selectedMed, setSelectedMed] = useState<{ _id?: string; name: string; category?: string; qty?: string; price?: string; reorder?: string; expiry?: string; supplier?: string } | null>(null);
  const [checking, setChecking] = useState(true);
  const [stats, setStats] = useState<StatsData>({});
  const [prescriptions, setPrescriptions] = useState<PrescriptionRow[]>([]);
  const [medications, setMedications] = useState<{ _id?: string; name: string; category?: string; qty?: string; reorder?: string; price?: string; expiry?: string; supplier?: string; lowStock?: boolean }[]>([]);
  const [dispensingHistory, setDispensingHistory] = useState<{ _id?: string; patient?: { firstName?: string; lastName?: string }; dispensedAt?: string; items?: { medication?: { name?: string }; quantity?: number }[] }[]>([]);
  const [suppliers, setSuppliers] = useState<{ _id?: string; name?: string }[]>([]);

  useEffect(() => {
    checkAuth().then((ok) => {
      setChecking(false)
      if (!ok) router.push("/login")
      else setIsAuth(true)
    })
  }, [router])

  useEffect(() => {
    if (!isAuth) return
    api.get<StatsData>("/dashboard/stats").then((r) => setStats(r.data || {})).catch(() => setStats({}))
    api.get<PrescriptionRow[]>("/prescriptions").then((r) => setPrescriptions(Array.isArray(r.data) ? r.data : [])).catch(() => setPrescriptions([]))
    api.get<{ _id?: string; name?: string }[]>("/pharmacy/suppliers").then((r) => setSuppliers(Array.isArray(r.data) ? r.data : [])).catch(() => setSuppliers([]))
    api.get<{ _id?: string; name: string; quantityInStock?: number; reorderLevel?: number; unitPrice?: number; expiryDate?: string; form?: string; supplier?: { name?: string } }[]>("/pharmacy/medications").then((r) => {
      const meds = Array.isArray(r.data) ? r.data : []
      setMedications(meds.map((m) => ({
        _id: m._id,
        name: m.name,
        category: m.form || "—",
        qty: String(m.quantityInStock ?? "—"),
        reorder: String(m.reorderLevel ?? "—"),
        price: m.unitPrice != null ? `GHC ${m.unitPrice}` : "—",
        expiry: m.expiryDate ? new Date(m.expiryDate).toLocaleDateString() : "—",
        supplier: typeof m.supplier === "object" && m.supplier?.name ? m.supplier.name : "—",
        lowStock: (m.quantityInStock ?? 0) <= (m.reorderLevel ?? 0),
      })))
    }).catch(() => setMedications([]))
  }, [isAuth])

  useEffect(() => {
    if (!isAuth || !selectedMed?._id || !isDetailOpen) return
    api.get<typeof dispensingHistory>(`/pharmacy/dispensing-history?medicationId=${selectedMed._id}`)
      .then((r) => setDispensingHistory(Array.isArray(r.data) ? r.data : []))
      .catch(() => setDispensingHistory([]))
  }, [isAuth, selectedMed?._id, isDetailOpen])

  const mapStatus = (s: string) => {
    if (s === "pending") return { ui: "PENDING", type: "new" }
    if (s === "dispensed" || s === "partially-dispensed") return { ui: "Ready", type: "ready" }
    return { ui: "Delivered", type: "completed" }
  }

  const filterCounts = React.useMemo(() => {
    const all = prescriptions.length
    const newCount = prescriptions.filter((p) => p.status === "pending").length
    const readyCount = prescriptions.filter((p) => ["dispensed", "partially-dispensed"].includes(p.status)).length
    const completedCount = prescriptions.filter((p) => p.status === "completed").length
    return [
      { id: "all", label: "All", count: all },
      { id: "new", label: "New", count: newCount },
      { id: "ready", label: "Ready", count: readyCount },
      { id: "completed", label: "Completed", count: completedCount },
    ]
  }, [prescriptions])

  const statCards = [
    { label: "Today Prescription", value: String(prescriptions.filter((p) => p.status === "pending").length) },
    { label: "Ready for pick", value: String(stats.dispensedToday ?? "—") },
    { label: "Out for Delivery", value: String(stats.outForDelivery ?? 0) },
    { label: "Low Stock Items", value: String(stats.lowStockCount ?? "—") },
  ]

  const filteredPrescriptions = activeFilter === "all"
    ? prescriptions
    : prescriptions.filter((px) => mapStatus(px.status).type === activeFilter);

  const stockMedications = medications.length > 0 ? medications : []

  return (
    <div className="flex flex-col min-h-screen font-sans">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="relative w-12 h-12">
             <Image src="/images/dashboard-logo.png" alt="Logo" fill className="object-contain" />
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-xl text-green-600 leading-none hidden">Premier Care</span>
            <span className="text-[11px] font-bold text-blue-600 uppercase tracking-wide">Pharmacy's Portal</span>
          </div>
        </div>

        <div className="flex-1 max-w-xl mx-12 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input 
            className="pl-11 h-11 bg-gray-50 border-gray-200 rounded-xl text-sm placeholder:text-gray-400" 
            placeholder="Search patients prescriptions" 
          />
        </div>

        <div className="flex items-center gap-4">
          <Button 
            onClick={() => setIsWalkInOpen(true)}
            className="bg-[#22c55e] hover:bg-green-600 text-white rounded-xl px-5 h-11 font-bold text-sm shadow-none"
          >
            Walk in sales
          </Button>
          <Button 
            onClick={() => setIsStockOpen(true)}
            className="bg-[#2563eb] hover:bg-blue-700 text-white rounded-xl px-5 h-11 font-bold text-sm shadow-none"
          >
            Manage Stock
          </Button>
          <button className="p-2 text-gray-400 hover:text-gray-600 relative">
            <Bell className="w-6 h-6" />
            <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>
          <button className="p-1 border-2 border-gray-200 rounded-full text-gray-400 hover:text-gray-600">
            <User className="w-7 h-7" />
          </button>
        </div>
      </header>

      <main className="p-10 space-y-8 max-w-[1600px] mx-auto w-full">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {statCards.map((stat, i) => (
            <Card key={i} className="p-6 rounded-2xl border-gray-200 shadow-sm bg-white flex flex-col justify-between h-32">
              <p className="text-gray-500 text-sm font-medium">{stat.label}</p>
              <p className="text-3xl font-bold text-gray-900 tracking-tight">{stat.value}</p>
            </Card>
          ))}
        </div>

        {/* Filters Pill Tab */}
        <div className="flex items-center gap-4">
          {filterCounts.map((filter) => (
            <button 
              key={filter.id} 
              onClick={() => setActiveFilter(filter.id)}
              className={`rounded-xl h-10 px-6 text-sm font-bold transition-all ${
                activeFilter === filter.id 
                  ? "bg-[#22c55e] text-white shadow-md shadow-green-100" 
                  : "bg-white text-gray-500 hover:bg-gray-50 border border-gray-100"
              }`}
            >
              {filter.label} ({filter.count})
            </button>
          ))}
        </div>

        <div className="space-y-6">
          <h2 className="font-bold text-xl text-gray-900">Prescriptions</h2>
          
          <div className="space-y-8">
            {filteredPrescriptions.length === 0 && (
              <p className="text-gray-500 text-center py-8">No prescriptions found</p>
            )}
            {filteredPrescriptions.map((px) => {
              const { ui: statusUi } = mapStatus(px.status)
              const patientName = px.patient ? [px.patient.firstName, px.patient.lastName].filter(Boolean).join(" ") : "—"
              const doctorName = px.doctor ? `Dr. ${[px.doctor.firstName, px.doctor.lastName].filter(Boolean).join(" ")}` : "—"
              const dateStr = px.createdAt ? new Date(px.createdAt).toISOString().slice(0, 10) : "—"
              const medStrings = (px.medications || []).map((m) => `${m.name} ${m.dosage || ""}`.trim() || m.name)
              const actions: string[] = px.status === "pending" ? ["Mark Ready for Pickup"] : px.status === "dispensed" || px.status === "partially-dispensed" ? ["Print Label"] : []
              return (
              <Card key={px._id} className="overflow-hidden border-gray-200 rounded-2xl shadow-sm bg-white p-8 relative hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-6">
                  <div className="space-y-1">
                    <h3 className="text-2xl font-bold text-gray-900 tracking-tight">{patientName}</h3>
                    <div className="flex flex-col text-sm text-gray-500 font-medium">
                      <span>Doctor: {doctorName}</span>
                      <span>Date: {dateStr}</span>
                    </div>
                  </div>
                  <Badge className={`rounded-full px-6 py-1.5 font-bold text-[11px] uppercase tracking-wider border-none ${
                    statusUi === "PENDING" ? "bg-[#fef3c7] text-[#d97706] hover:bg-[#fef3c7]" :
                    statusUi === "Ready" ? "bg-[#dbeafe] text-[#2563eb] hover:bg-[#dbeafe]" :
                    statusUi === "Delivery" ? "bg-[#f3e8ff] text-[#9333ea] hover:bg-[#f3e8ff]" :
                    "bg-[#dcfce7] text-[#16a34a] hover:bg-[#dcfce7]"
                  }`}>
                    {statusUi}
                  </Badge>
                </div>

                <div className="space-y-6">
                  <div>
                    <h4 className="text-base font-bold text-gray-900 mb-3 tracking-tight">Medications:</h4>
                    <ul className="space-y-3">
                      {medStrings.map((med, i) => (
                        <li key={i} className="flex items-center justify-between group">
                          <div className="flex items-center gap-3">
                             <div className="w-2 h-2 rounded-full bg-gray-900"></div>
                             <span className="text-sm text-gray-700 font-medium">{med}</span>
                          </div>
                          <button className="text-red-400 opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-red-50 rounded">
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Doctor's Notes Section */}
                  <div className="bg-[#eff6ff] p-5 rounded-2xl border border-[#bfdbfe]">
                    <h4 className="text-sm font-bold text-[#2563eb] mb-2 uppercase tracking-wide">Doctor's Notes:</h4>
                    <p className="text-sm text-[#1e40af] leading-relaxed font-medium opacity-90">
                      {px.notes || "—"}
                    </p>
                  </div>

                  {/* Patient Allergies Section */}
                  <div className="bg-[#fef2f2] p-5 rounded-2xl border border-[#fee2e2]">
                    <h4 className="text-sm font-bold text-[#dc2626] mb-2 uppercase tracking-wide">Patient Allergies:</h4>
                    <p className="text-sm text-[#991b1b] font-medium opacity-90 tracking-wide">
                      —
                    </p>
                  </div>

                  {/* Action Buttons */}
                  {actions.length > 0 && (
                  <div className="flex items-center gap-4 pt-4">
                    {actions.map((action, i) => (
                      <Button 
                        key={i}
                        className={`rounded-xl h-12 px-8 font-bold text-sm shadow-none transition-all ${
                          action === "Confirm Delivery"
                            ? "bg-[#22c55e] hover:bg-green-600 text-white"
                            : action === "Mark Ready for Pickup" || action === "Out for Delivery"
                            ? "bg-[#2563eb] hover:bg-blue-700 text-white"
                            : "bg-[#6b7280] hover:bg-gray-600 text-white"
                        }`}
                      >
                        {action}
                      </Button>
                    ))}
                  </div>
                  )}
                </div>
              </Card>
            )})}
          </div>
        </div>
      </main>

      {/* Stock Management Modal */}
      <Dialog open={isStockOpen} onOpenChange={setIsStockOpen}>
        <DialogContent className="max-w-2xl p-0 overflow-hidden border-none rounded-2xl max-h-[90vh] flex flex-col">
          <div className="p-6 bg-white overflow-y-auto flex-1">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-900">Stock Management</h2>
            </div>
            
            <div className="space-y-4">
              {stockMedications.map((med, i) => (
                <div key={i} className="border border-gray-100 rounded-xl p-4 group">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-gray-900">{med.name}</h3>
                      {med.category && <Badge variant="secondary" className="bg-gray-100 text-gray-500 text-[10px] uppercase px-2 font-bold">{med.category}</Badge>}
                      {med.lowStock && <Badge className="bg-red-100 text-red-600 text-[10px] uppercase px-2 font-bold">Low Stock</Badge>}
                    </div>
                    <button className="text-red-400 p-1 hover:bg-red-50 rounded">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  
                  <div className="flex items-end justify-between gap-4">
                    <div className="flex-1 grid grid-cols-4 gap-4">
                      <div>
                        <p className="text-[10px] font-bold text-gray-400 uppercase">Quantity</p>
                        <p className="text-sm font-bold text-gray-700">{med.qty}</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-gray-400 uppercase">Reorder Level</p>
                        <p className="text-sm font-bold text-gray-700">{med.reorder}</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-gray-400 uppercase">Per Unit Price</p>
                        <p className="text-sm font-bold text-gray-700">{med.price}</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-gray-400 uppercase">Expiry Date</p>
                        <p className="text-sm font-bold text-gray-700 truncate">{med.expiry}</p>
                      </div>
                    </div>
                    
                    <Button 
                      onClick={() => {
                        setSelectedMed(med);
                        setIsDetailOpen(true);
                      }}
                      className="bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-bold uppercase rounded-lg h-8 px-4 flex-shrink-0 mb-1"
                    >
                      Update
                    </Button>
                  </div>
                </div>
              ))}
            </div>
            
            <Button 
              onClick={() => setIsAddMedOpen(true)}
              className="w-full mt-6 bg-[#22c55e] hover:bg-green-600 text-white rounded-xl h-12 font-bold text-sm flex items-center justify-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Add New Medication
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Add New Medication Modal */}
      <Dialog open={isAddMedOpen} onOpenChange={setIsAddMedOpen}>
        <DialogContent className="max-w-2xl p-0 border-none rounded-2xl max-h-[90vh] flex flex-col overflow-hidden">
          <div className="p-8 bg-white overflow-y-auto flex-1">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-bold text-gray-900">Add New Medication</h2>
            </div>
            
            <div className="space-y-6">
              <div className="space-y-2">
                <Label className="text-sm font-bold text-gray-700">Medication Name *</Label>
                <Input className="h-12 rounded-xl bg-gray-50 border-gray-100" placeholder="e.g. Amoxicillin 500mg" />
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-bold text-gray-700">Category *</Label>
                <Select>
                  <SelectTrigger className="h-12 rounded-xl bg-gray-50 border-gray-100">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="antibiotic">Antibiotic</SelectItem>
                    <SelectItem value="gastro">Gastrointestinal</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-sm font-bold text-gray-700">Initial Quantity *</Label>
                  <Input className="h-12 rounded-xl bg-gray-50 border-gray-100" placeholder="e.g. 500" />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-bold text-gray-700">Reorder Level</Label>
                  <Input className="h-12 rounded-xl bg-gray-50 border-gray-100" placeholder="e.g. 100" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-sm font-bold text-gray-700">Manufacturer</Label>
                  <Input className="h-12 rounded-xl bg-gray-50 border-gray-100" placeholder="e.g. Pfizer" />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-bold text-gray-700">Supplier *</Label>
                  <Select>
                    <SelectTrigger className="h-12 rounded-xl bg-gray-50 border-gray-100">
                      <SelectValue placeholder="Select Supplier" />
                    </SelectTrigger>
                    <SelectContent>
                      {suppliers.map((s) => (
                        <SelectItem key={s._id} value={String(s._id)}>{s.name ?? "—"}</SelectItem>
                      ))}
                      {suppliers.length === 0 && <SelectItem value="" disabled>No suppliers</SelectItem>}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-sm font-bold text-gray-700">Expiry Date</Label>
                  <Input className="h-12 rounded-xl bg-gray-50 border-gray-100" type="date" />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-bold text-gray-700">Unit Price (GHC)</Label>
                  <Input className="h-12 rounded-xl bg-gray-50 border-gray-100" placeholder="e.g. 10" />
                </div>
              </div>

              <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100">
                <h4 className="text-xs font-bold text-blue-600 mb-2 uppercase flex items-center gap-2">
                  <Info className="w-3.5 h-3.5" />
                  Important Notes
                </h4>
                <ul className="text-[11px] text-blue-700 space-y-1 font-medium list-disc ml-4">
                  <li>Fields marked with * are required.</li>
                  <li>Ensure medication details match the physician stock.</li>
                  <li>Double-check expiry dates before adding.</li>
                </ul>
              </div>

              <div className="flex gap-4 pt-4">
                <Button className="flex-1 bg-[#22c55e] hover:bg-green-600 text-white rounded-xl h-12 font-bold text-sm gap-2">
                  <Plus className="w-5 h-5" />
                  Add Medication
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setIsAddMedOpen(false)}
                  className="flex-1 rounded-xl h-12 font-bold text-sm text-gray-500 border-gray-200"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Medication Detail Modal */}
      <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <DialogContent className="max-w-3xl p-0 border-none rounded-2xl max-h-[90vh] flex flex-col overflow-hidden">
          <div className="p-8 bg-white overflow-y-auto flex-1">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-bold text-gray-900">{selectedMed?.name}</h2>
            </div>

            <div className="bg-gray-50 rounded-2xl p-6 mb-8 grid grid-cols-2 gap-y-6">
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Medication Information</p>
                <div className="space-y-4">
                  <div>
                    <p className="text-xs text-gray-400 font-bold uppercase">Unit Price</p>
                    <p className="text-sm font-bold text-gray-700">{selectedMed?.price ?? "—"}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 font-bold uppercase">Reorder Level</p>
                    <p className="text-sm font-bold text-gray-700">{selectedMed?.reorder ?? "—"}</p>
                  </div>
                </div>
              </div>
              <div className="pt-5 space-y-4">
                <div>
                  <p className="text-xs text-gray-400 font-bold uppercase">Expiry Date</p>
                  <p className="text-sm font-bold text-gray-700">{selectedMed?.expiry ?? "—"}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-bold uppercase">Supplier</p>
                  <p className="text-sm font-bold text-gray-700">{selectedMed?.supplier ?? "—"}</p>
                </div>
              </div>
            </div>

            <div className="space-y-8">
              <div>
                <h4 className="text-sm font-bold text-gray-900 mb-4 tracking-tight">Recent Usage History</h4>
                <div className="space-y-3">
                  {dispensingHistory.length === 0 && (
                    <p className="text-sm text-gray-500 py-4">No dispensing history for this medication</p>
                  )}
                  {dispensingHistory.slice(0, 10).map((order) => {
                    const patientName = order.patient ? [order.patient.firstName, order.patient.lastName].filter(Boolean).join(" ") : "Patient"
                    const item = order.items?.find((i: { medication?: { _id?: string } | string }) =>
                      (typeof i.medication === "object" && i.medication?._id === selectedMed?._id) || (typeof i.medication === "string" && i.medication === selectedMed?._id)
                    ) || order.items?.[0]
                    const qty = item?.quantity ?? 0
                    const dateStr = order.dispensedAt ? new Date(order.dispensedAt).toLocaleDateString("en-GB", { year: "numeric", month: "2-digit", day: "2-digit" }) : "—"
                    return (
                      <div key={order._id} className="flex items-center justify-between p-4 bg-gray-50/50 rounded-xl border border-gray-100">
                        <div className="flex items-center gap-4">
                          <Badge className="bg-blue-100 text-blue-600 text-[10px] font-bold hover:bg-blue-100 px-3">{dateStr}</Badge>
                          <div>
                            <p className="text-sm font-bold text-gray-900">{patientName}</p>
                            <p className="text-[10px] text-gray-400 font-bold">Dispensed</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-bold text-red-500">-{qty} units</p>
                          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">Dispensed</p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              <div>
                <h4 className="text-sm font-bold text-gray-900 mb-4 tracking-tight">Stock Movement</h4>
                <p className="text-sm text-gray-500 py-2">Dispensing events above reflect stock movements. Full stock movement tracking is available from dispensing history.</p>
              </div>
            </div>

            <div className="flex gap-4 pt-8">
              <Button className="flex-1 bg-[#22c55e] hover:bg-green-600 text-white rounded-xl h-12 font-bold text-sm gap-2 uppercase tracking-tight">
                <RotateCcw className="w-5 h-5" />
                Update Stock
              </Button>
              <Button 
                variant="outline" 
                onClick={() => setIsDetailOpen(false)}
                className="flex-1 rounded-xl h-12 font-bold text-sm text-gray-500 border-gray-200 uppercase tracking-tight"
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Walk In Sales Modal */}
      <Dialog open={isWalkInOpen} onOpenChange={setIsWalkInOpen}>
        <DialogContent className="max-w-2xl p-0 border-none rounded-2xl max-h-[90vh] flex flex-col overflow-hidden">
          <div className="p-8 bg-white overflow-y-auto flex-1">
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900">Walk In Sales</h2>
              <p className="text-sm text-gray-500 font-medium">Over the counter Purchase</p>
            </div>

            <div className="border-2 border-[#3b82f6] rounded-xl overflow-hidden">
              {/* Customer Information Section */}
              <div className="p-6 border-b border-gray-100">
                <h4 className="text-xs font-bold text-gray-500 uppercase mb-4">Customer Information (Optional)</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-xs font-bold text-gray-700">Customer Name</Label>
                    <Input className="h-10 rounded-lg bg-white border-gray-200" placeholder="mm/dd/yyyy" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-bold text-gray-700">Phone Number</Label>
                    <Input className="h-10 rounded-lg bg-white border-gray-200" placeholder="xx xxx xxxx" />
                  </div>
                </div>
              </div>

              {/* Add Items Section */}
              <div className="p-6 bg-[#eff6ff]/30 border-b border-gray-100">
                <h4 className="text-xs font-bold text-gray-500 uppercase mb-4">Add Items</h4>
                <div className="flex items-end gap-3">
                  <div className="flex-[2] space-y-2">
                    <Label className="text-xs font-bold text-gray-700">Select Medication *</Label>
                    <Select>
                      <SelectTrigger className="h-10 rounded-lg bg-white border-gray-200">
                        <SelectValue placeholder="Select Medication" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="amox">Amoxicillin 500mg</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex-1 space-y-2">
                    <Label className="text-xs font-bold text-gray-700">Quantity *</Label>
                    <Input className="h-10 rounded-lg bg-white border-gray-200" defaultValue="0" />
                  </div>
                  <div className="flex-[2] space-y-2">
                    <Label className="text-xs font-bold text-gray-700">Unit Price(GHC)</Label>
                    <Select>
                      <SelectTrigger className="h-10 rounded-lg bg-white border-gray-200">
                        <SelectValue placeholder="Select Medication" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="3">GHC 3.00</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button className="bg-[#22c55e] hover:bg-green-600 text-white rounded-lg h-10 w-10 p-0 flex-shrink-0">
                    <Plus className="w-5 h-5" />
                  </Button>
                </div>
              </div>

              {/* Items in Cart Section */}
              <div className="bg-gray-100/50">
                <div className="px-6 py-2 border-b border-gray-100">
                  <h4 className="text-xs font-bold text-gray-500 uppercase">Items in Cart (1)</h4>
                </div>
                <div className="p-6 bg-white border-b border-gray-100">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold text-gray-900">Amoxicillin 500mg</p>
                      <p className="text-[10px] text-gray-400 font-bold uppercase mt-1">10 units x GHC 3.00</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <p className="text-sm font-bold text-gray-900 uppercase">Ghc 50.00</p>
                      <button className="text-red-500">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Payment Section */}
              <div className="p-6 border-b border-gray-100">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-xs font-bold text-gray-500 uppercase">Payment Method</Label>
                    <Select>
                      <SelectTrigger className="h-10 rounded-lg bg-white border-gray-200">
                        <SelectValue placeholder="Mobile Money" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="momo">Mobile Money</SelectItem>
                        <SelectItem value="cash">Cash</SelectItem>
                        <SelectItem value="card">Card</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2 pt-6">
                    <Input className="h-10 rounded-lg bg-white border-gray-200" placeholder="Any additional notes" />
                  </div>
                </div>
              </div>

              {/* Total Summary Section */}
              <div className="p-6 bg-[#f0fdf4] flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold text-gray-500 uppercase mb-1">Total Amount</p>
                  <p className="text-2xl font-bold text-[#22c55e]">—</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-bold text-gray-500 uppercase">Items: 0</p>
                  <p className="text-[10px] font-bold text-gray-500 uppercase">Payment: —</p>
                </div>
              </div>
            </div>

            <div className="flex gap-4 pt-8">
              <Button 
                variant="outline"
                onClick={() => setIsWalkInOpen(false)}
                className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-600 border-none rounded-xl h-12 font-bold text-sm"
              >
                Cancel
              </Button>
              <Button className="flex-[2] bg-[#22c55e] hover:bg-green-600 text-white rounded-xl h-12 font-bold text-sm">
                Complete sale and Print label
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
