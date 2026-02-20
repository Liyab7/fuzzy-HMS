"use client"

import * as React from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { MapPin } from "lucide-react"
import { AddHospitalModal } from "@/components/modals/add-hospital-modal"
import { EditHospitalModal } from "@/components/modals/edit-hospital-modal"
import { api } from "@/lib/api"

interface HospitalRow {
  _id?: string
  name?: string
  address?: { city?: string }
  code?: string
}

interface HospitalStats {
  membersCount?: number
  activeClaimsCount?: number
  staffCount?: number
  todayAppointments?: number
}

interface HospitalManagementViewProps {
  onViewDetails: (hospital: any) => void
}

export function HospitalManagementView({ onViewDetails }: HospitalManagementViewProps) {
  const [addHospitalOpen, setAddHospitalOpen] = React.useState(false)
  const [editingHospital, setEditingHospital] = React.useState<any>(null)
  const [hospitals, setHospitals] = React.useState<HospitalRow[]>([])
  const [statsMap, setStatsMap] = React.useState<Record<string, HospitalStats>>({})

  const refreshHospitals = React.useCallback(() => {
    api.get<HospitalRow[]>("/hospitals").then((r) => setHospitals(Array.isArray(r.data) ? r.data : [])).catch(() => setHospitals([]))
  }, [])

  React.useEffect(() => { refreshHospitals() }, [refreshHospitals])

  React.useEffect(() => {
    const ids = hospitals.map((h) => h._id).filter(Boolean) as string[]
    ids.forEach((id) => {
      api.get<HospitalStats>(`/hospitals/${id}/stats`).then((r) => {
        setStatsMap((prev) => ({ ...prev, [id]: r.data || {} }))
      }).catch(() => {})
    })
  }, [hospitals])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-[14px] font-extrabold text-[#1A335E] uppercase tracking-tight">Hospital Management</h2>
        <Button 
          onClick={() => setAddHospitalOpen(true)}
          className="bg-[#3B82F6] hover:bg-blue-600 text-white font-bold rounded-md h-9 px-6 text-[12px]"
        >
          Add New Hospital
        </Button>
      </div>

      <div className="space-y-4">
        {hospitals.length === 0 && (
          <div className="p-12 text-center text-muted-foreground">No hospitals found</div>
        )}
        {hospitals.map((hospital) => (
          <Card key={hospital._id} className="border border-gray-100 shadow-none rounded-lg overflow-hidden group hover:border-gray-200 transition-all">
            <CardContent className="p-5 flex items-center justify-between">
              <div className="space-y-5 flex-1">
                <div className="space-y-0.5">
                  <h3 
                    onClick={() => onViewDetails(hospital)}
                    className="text-[15px] font-bold text-gray-900 cursor-pointer hover:text-blue-500 transition-colors"
                  >
                    {hospital.name || "—"}
                  </h3>
                  <div className="flex items-center gap-1.5 text-gray-400">
                    <MapPin className="w-3.5 h-3.5" />
                    <span className="text-[12px] font-medium">{hospital.address?.city || "—"}</span>
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-6">
                  <Metric label="Members" value={statsMap[hospital._id!]?.membersCount != null ? String(statsMap[hospital._id!].membersCount) : "—"} />
                  <Metric label="Pool Balance" value="—" />
                  <Metric label="Active Claims" value={statsMap[hospital._id!]?.activeClaimsCount != null ? String(statsMap[hospital._id!].activeClaimsCount) : "—"} />
                  <Metric label="Today" value={statsMap[hospital._id!]?.todayAppointments != null ? String(statsMap[hospital._id!].todayAppointments) : "—"} valueColor="text-[#22C55E]" />
                </div>
              </div>

              <div className="flex flex-col items-end gap-3">
                <button 
                  onClick={() => setEditingHospital(hospital)}
                  className="px-4 py-1.5 border border-gray-100 rounded-md text-[11px] font-bold text-gray-500 hover:bg-gray-50 transition-all"
                >
                  Edit
                </button>
                <button 
                  onClick={() => onViewDetails(hospital)}
                  className="text-[12px] font-bold text-blue-500 hover:underline"
                >
                  View Profile
                </button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <AddHospitalModal open={addHospitalOpen} onOpenChange={setAddHospitalOpen} onCreated={refreshHospitals} />
      <EditHospitalModal 
        open={!!editingHospital} 
        onOpenChange={(open) => !open && setEditingHospital(null)} 
        hospital={editingHospital} 
      />
    </div>
  )
}

function Metric({ label, value, valueColor = "text-gray-900" }: { label: string, value: string, valueColor?: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[11px] font-bold text-gray-400 uppercase tracking-tight">{label}</span>
      <span className={cn("text-[13px] font-black tracking-tight", valueColor)}>{value}</span>
    </div>
  )
}

import { cn } from "@/lib/utils"

