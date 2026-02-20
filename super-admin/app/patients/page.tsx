"use client"

import * as React from "react"
import { Search, User } from "lucide-react"
import { Topbar } from "@/components/topbar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { PatientDetails } from "@/components/patients/patient-details"
import { api } from "@/lib/api"

interface PatientRow {
  _id?: string
  user?: { firstName?: string; lastName?: string; phone?: string; email?: string }
  firstName?: string
  lastName?: string
  phone?: string
  pvid?: string
  dateOfBirth?: string
  gender?: string
}

function getAge(dob?: string) {
  if (!dob) return "—"
  const birth = new Date(dob)
  const now = new Date()
  return `${Math.floor((now.getTime() - birth.getTime()) / (365.25 * 24 * 60 * 60 * 1000))} years`
}

export default function PatientsPage() {
  const [viewMode, setViewMode] = React.useState<'list' | 'details'>('list')
  const [selectedPatient, setSelectedPatient] = React.useState<any>(null)
  const [patients, setPatients] = React.useState<PatientRow[]>([])
  const [stats, setStats] = React.useState({ total: 0, appointmentsToday: 0 })
  const [search, setSearch] = React.useState("")

  React.useEffect(() => {
    api.get<{ patients?: PatientRow[]; total?: number }>(`/patients?limit=50${search ? `&search=${encodeURIComponent(search)}` : ""}`)
      .then((r) => {
        setPatients(r.data?.patients || [])
        setStats((s) => ({ ...s, total: r.data?.total ?? r.data?.patients?.length ?? 0 }))
      })
      .catch(() => setPatients([]))
  }, [search])

  React.useEffect(() => {
    api.get<{ appointmentsToday?: number }>("/dashboard/stats")
      .then((r) => r.success && r.data && setStats((s) => ({ ...s, appointmentsToday: (r.data as { appointmentsToday?: number }).appointmentsToday ?? 0 })))
      .catch(() => {})
  }, [])

  const handlePatientClick = (patient: any) => {
    setSelectedPatient(patient)
    setViewMode('details')
  }

  const patientStats = [
    { label: "Total Patients", value: String(stats.total), color: "text-blue-600" },
    { label: "Active Patients", value: String(stats.total), color: "text-green-600" },
    { label: "Today's Appointments", value: String(stats.appointmentsToday), color: "text-purple-600" },
    { label: "New This Month", value: String(stats.total), color: "text-orange-600" },
  ]

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Topbar />

      <div className="p-8 space-y-8">
        {viewMode === 'list' ? (
          <>
            {/* Stats Row */}
            <div className="grid grid-cols-4 gap-6">
              {patientStats.map((stat, i) => (
                <Card key={i} className="border border-border/40 shadow-none rounded-2xl bg-white">
                  <CardContent className="p-6">
                    <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">{stat.label}</p>
                    <h3 className={`text-2xl font-black ${stat.color}`}>{stat.value}</h3>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Filters */}
            <div className="flex items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-border/40">
              <div className="flex items-center gap-4 flex-1 max-w-2xl">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input 
                    placeholder="Search Patient..." 
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-11 bg-muted/30 border-none rounded-xl h-12 shadow-none font-medium"
                  />
                </div>
                <Select>
                  <SelectTrigger className="w-64 bg-white border border-border/60 rounded-xl h-12 shadow-none font-bold text-muted-foreground text-sm uppercase tracking-wider">
                    <SelectValue placeholder="All Status" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-border/40 shadow-xl">
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button variant="outline" className="rounded-xl px-6 h-12 font-bold border-border/60 hover:bg-muted/50">
                Export
              </Button>
            </div>

            {/* Patients List */}
            <div className="space-y-4">
              {patients.length === 0 && (
                <Card className="border border-border/40 shadow-none rounded-2xl bg-white">
                  <CardContent className="p-12 text-center text-muted-foreground">No patients found</CardContent>
                </Card>
              )}
              {patients.map((p) => {
                const name = [p.firstName, p.lastName].filter(Boolean).join(" ").trim() || [p.user?.firstName, p.user?.lastName].filter(Boolean).join(" ").trim() || "—"
                const phone = p.phone || p.user?.phone || "—"
                return (
                <Card 
                  key={p._id} 
                  onClick={() => handlePatientClick({ ...p, name, id: p._id })}
                  className="border border-border/40 shadow-none rounded-2xl bg-white overflow-hidden hover:border-primary/20 transition-all cursor-pointer group"
                >
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-6">
                        <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600">
                          <User className="w-7 h-7" />
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-3">
                            <h4 className="font-black text-lg text-foreground group-hover:text-primary transition-colors">{name}</h4>
                            <Badge className="bg-green-100 text-green-600 border-none shadow-none font-black text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-lg">
                              Active
                            </Badge>
                          </div>
                          <p className="text-sm font-bold text-muted-foreground">
                            {p.pvid || p._id} • {getAge(p.dateOfBirth)} • {p.gender || "—"}
                          </p>
                          <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                             {phone}
                          </p>
                        </div>
                      </div>
                      <div className="text-right space-y-1">
                        <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest leading-none">Last Visit</p>
                        <p className="text-sm font-bold text-foreground">—</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )})}
            </div>
          </>
        ) : (
          <PatientDetails patient={selectedPatient} onBack={() => setViewMode('list')} />
        )}
      </div>
    </div>
  )
}
