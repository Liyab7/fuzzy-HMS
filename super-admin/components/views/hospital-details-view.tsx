"use client"

import * as React from "react"
import { Card, CardContent } from "@/components/ui/card"
import { ChevronLeft, Building2, MapPin, Calendar, Users, CheckCircle2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { api } from "@/lib/api"

interface HospitalDetailsViewProps {
  hospital: {
    _id: string
    name?: string
    address?: { street?: string; city?: string; state?: string; country?: string }
    createdAt?: string
  }
  onBack: () => void
}

interface HospitalStats {
  staffCount?: number
  appointmentCount?: number
  todayAppointments?: number
  membersCount?: number
  activeClaimsCount?: number
  claimsPaidThisMonth?: number
}

function formatAddress(addr: HospitalDetailsViewProps["hospital"]["address"]): string {
  if (!addr) return "—"
  const parts = [addr.street, addr.city, addr.state, addr.country].filter(Boolean)
  return parts.length ? parts.join(", ") : "—"
}

function formatJoined(createdAt: string | undefined): string {
  if (!createdAt) return "—"
  const d = new Date(createdAt)
  return isNaN(d.getTime()) ? "—" : d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
}

export function HospitalDetailsView({ hospital: initialHospital, onBack }: HospitalDetailsViewProps) {
  const [activeTab, setActiveTab] = React.useState<"Overview" | "HealthConnect" | "Configuration">("Overview")
  const [hospital, setHospital] = React.useState<HospitalDetailsViewProps["hospital"] & { createdAt?: string }>(initialHospital)
  const [stats, setStats] = React.useState<HospitalStats | null>(null)

  React.useEffect(() => {
    if (!initialHospital._id) return
    Promise.all([
      api.get<HospitalDetailsViewProps["hospital"] & { createdAt?: string }>(`/hospitals/${initialHospital._id}`),
      api.get<HospitalStats>(`/hospitals/${initialHospital._id}/stats`),
    ]).then(([hRes, sRes]) => {
      if (hRes?.data) setHospital(hRes.data)
      if (sRes?.data) setStats(sRes.data)
    }).catch(() => {})
  }, [initialHospital._id])

  const displayName = hospital.name || "—"
  const displayAddress = formatAddress(hospital.address)
  const joinedText = formatJoined(hospital.createdAt)
  const membersCount = stats?.membersCount != null ? String(stats.membersCount) : "—"

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-6">
        <button 
          onClick={onBack}
          className="w-10 h-10 rounded-full border border-gray-100 flex items-center justify-center hover:bg-gray-50 transition-all shrink-0"
        >
          <ChevronLeft className="w-5 h-5 text-gray-600" />
        </button>
        
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-500 flex items-center justify-center shadow-lg shadow-blue-100">
            <Building2 className="w-6 h-6 text-white" />
          </div>
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-3">
              <h2 className="text-[18px] font-bold text-gray-900">{displayName}</h2>
              <span className="text-[10px] font-bold text-green-500 uppercase px-2 py-0.5 rounded-md bg-green-50 border border-green-100">Active</span>
            </div>
            <div className="flex items-center gap-6 text-[12px] text-gray-400 font-medium">
              <div className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" />
                <span>{displayAddress}</span>
              </div>
              <div className="flex items-center gap-4 border-l border-gray-100 pl-6">
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Joined {joinedText}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5" />
                  <span>{membersCount} members</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-10 border-b border-gray-100 px-2">
        {["Overview", "HealthConnect", "Configuration"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab as any)}
            className={cn(
              "pb-4 text-[13px] font-bold transition-all relative",
              activeTab === tab
                ? "text-primary border-b-2 border-primary"
                : "text-gray-400 hover:text-gray-600"
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="pt-2">
        {activeTab === "Overview" && (
          <div className="flex items-center justify-center py-20 text-gray-400 font-medium text-[14px]">
            Hospital statistics and overview coming soon...
          </div>
        )}
        {activeTab === "HealthConnect" && <HealthConnectTab hospitalId={hospital._id} stats={stats} />}
        {activeTab === "Configuration" && <ConfigurationTab hospital={hospital} />}
      </div>
    </div>
  )
}

interface PlanRow {
  _id: string
  name?: string
  premium?: number
  hospital?: string | { _id: string }
}

function HealthConnectTab({ hospitalId, stats }: { hospitalId: string; stats: HospitalStats | null }) {
  const [tiers, setTiers] = React.useState<Array<{ name: string; price: string; members: string; percent: string }>>([])
  const totalMembers = stats?.membersCount ?? 0

  React.useEffect(() => {
    if (!hospitalId) return
    Promise.all([
      api.get<PlanRow[]>("/health-connect/plans"),
      api.get<{ plan?: string | { _id: string } }[]>("/health-connect/members"),
    ]).then(([plansRes, membersRes]) => {
      const plans = Array.isArray(plansRes.data) ? plansRes.data : []
      const hospitalPlans = plans.filter((p) => (typeof p.hospital === "object" ? p.hospital?._id : p.hospital) === hospitalId)
      const members = Array.isArray(membersRes.data) ? membersRes.data : []
      const membersByPlan: Record<string, number> = {}
      members.forEach((m: { plan?: string | { _id: string }; hospital?: string | { _id: string } }) => {
        const hospId = typeof m.hospital === "object" ? m.hospital?._id : m.hospital
        if (hospId !== hospitalId) return
        const id = typeof m.plan === "object" ? m.plan?._id : m.plan
        if (id) membersByPlan[id] = (membersByPlan[id] || 0) + 1
      })
      const next = hospitalPlans.map((p) => {
        const count = membersByPlan[p._id] ?? 0
        const pct = totalMembers > 0 ? ((count / totalMembers) * 100).toFixed(1) : "0"
        return {
          name: p.name || "—",
          price: p.premium != null ? String(p.premium) : "—",
          members: String(count),
          percent: `${pct}%`,
        }
      })
      setTiers(next)
    }).catch(() => setTiers([]))
  }, [hospitalId, totalMembers])

  const claimsPaidDisplay = stats?.claimsPaidThisMonth != null ? `GHS ${stats.claimsPaidThisMonth.toLocaleString()}` : "—"

  return (
    <div className="space-y-6">
      <Card className="border border-gray-100 shadow-none rounded-lg overflow-hidden">
        <CardContent className="p-0">
          <div className="p-5 border-b border-gray-50 flex items-center justify-between">
            <h3 className="text-[13px] font-bold text-gray-800">Pricing Tiers & Membership</h3>
          </div>
          <div className="divide-y divide-gray-50">
            {tiers.length === 0 && (
              <div className="p-6 text-[13px] text-gray-500">No plans for this hospital.</div>
            )}
            {tiers.map((tier) => (
              <div key={tier.name} className="p-6 flex flex-col gap-6">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <h4 className="text-[14px] font-bold text-gray-900">{tier.name}</h4>
                    <div className="flex flex-col">
                      <span className="text-[13px] font-black text-blue-500">GHS {tier.price}</span>
                      <span className="text-[11px] text-gray-400 font-medium tracking-tight">Per month</span>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-green-500 uppercase px-2 py-0.5 rounded-md bg-green-50 border border-green-100">Active</span>
                </div>
                <div className="flex flex-col gap-1.5 pt-2 border-t border-gray-50 border-dashed">
                  <span className="text-[11px] font-bold text-gray-400 uppercase tracking-tight">Members on this tier</span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-[14px] font-black text-gray-700">{tier.members}</span>
                    <span className="text-[11px] text-gray-400 font-medium">{tier.percent} of total members</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="border border-gray-100 shadow-none rounded-lg overflow-hidden">
        <CardContent className="p-0">
          <div className="p-5 border-b border-gray-50">
            <h3 className="text-[13px] font-bold text-gray-800">Pool Performance</h3>
          </div>
          <div className="p-6 space-y-4">
            <PerformanceItem label="Current Pool Balance" value="—" />
            <PerformanceItem label="Monthly Contributions" value="—" />
            <PerformanceItem label="Claim Paid (This Month)" value={claimsPaidDisplay} />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function ConfigurationTab({ hospital }: { hospital?: { capacity?: number } }) {
  const capacityDisplay = hospital?.capacity != null ? `${hospital.capacity} beds` : "—"

  return (
    <div className="space-y-6">
      <Card className="border border-gray-100 shadow-none rounded-lg overflow-hidden">
        <CardContent className="p-0">
          <div className="p-5 border-b border-gray-50">
            <h3 className="text-[13px] font-bold text-gray-800">Medical Specialties</h3>
          </div>
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="text-[13px] text-gray-500 col-span-2">—</div>
          </div>
        </CardContent>
      </Card>

      <Card className="border border-gray-100 shadow-none rounded-lg overflow-hidden">
        <CardContent className="p-0">
          <div className="p-5 border-b border-gray-50">
            <h3 className="text-[13px] font-bold text-gray-800">System Settings</h3>
          </div>
          <div className="divide-y divide-gray-50">
            <SettingItem label="Hospital Capacity" value={capacityDisplay} actionLabel="Update" />
            <SettingItem label="Status" value="Active" actionLabel="Change Status" />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function PerformanceItem({ label, value }: { label: string, value: string }) {
  return (
    <div className="p-4 bg-gray-50/50 rounded-lg flex flex-col gap-1">
      <span className="text-[11px] font-bold text-gray-400 uppercase tracking-tight">{label}</span>
      <span className="text-[13px] font-black text-gray-700">{value}</span>
    </div>
  )
}

function SettingItem({ label, value, actionLabel }: { label: string, value: string, actionLabel: string }) {
  return (
    <div className="p-6 flex items-center justify-between group">
      <div className="flex flex-col gap-1">
        <span className="text-[13px] font-bold text-gray-800">{label}</span>
        <span className="text-[12px] text-gray-400 font-medium">{value}</span>
      </div>
      <button className="text-[12px] font-bold text-blue-500 hover:underline">{actionLabel}</button>
    </div>
  )
}
