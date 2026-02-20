"use client"

import * as React from "react"
import { Topbar } from "@/components/topbar"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { PlansAdministration } from "@/components/health-connect/plans-administration"
import { ClaimsProcessing } from "@/components/health-connect/claims-processing"
import { FinancialManagement } from "@/components/health-connect/financial-management"
import { MembersManagement } from "@/components/health-connect/members-management"
import { ClaimDetails } from "@/components/health-connect/claim-details"
import { MemberProfile } from "@/components/health-connect/member-profile"
import { api } from "@/lib/api"

export default function HealthConnectPage() {
  const [viewMode, setViewMode] = React.useState<'list' | 'claim-details' | 'member-details'>('list')
  const [selectedClaim, setSelectedClaim] = React.useState<any>(null)
  const [selectedMember, setSelectedMember] = React.useState<any>(null)
  const [healthStats, setHealthStats] = React.useState([{ label: "Total Members", value: "0", color: "text-blue-600" }, { label: "Pending Claims", value: "0", color: "text-orange-600" }, { label: "Monthly Revenue", value: "0", color: "text-green-600" }, { label: "Claims Paid (This month)", value: "GHS 0", color: "text-purple-600" }])

  React.useEffect(() => {
    const now = new Date()
    const startDate = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10)
    const endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().slice(0, 10)
    Promise.all([
      api.get<unknown[]>("/health-connect/members"),
      api.get<unknown[]>("/health-connect/claims"),
      api.get<{ revenue?: number; claimsApprovedTotal?: number }>(`/financial/summary?startDate=${startDate}&endDate=${endDate}`).catch(() => ({ data: null })),
    ]).then(([membersRes, claimsRes, summaryRes]) => {
      const members = Array.isArray(membersRes.data) ? membersRes.data : []
      const claims = Array.isArray(claimsRes.data) ? claimsRes.data : []
      const pending = claims.filter((c: { status?: string }) => c.status === "submitted" || c.status === "processing")
      const summary = summaryRes?.data
      const revenue = summary?.revenue != null ? `GHS ${summary.revenue.toLocaleString()}` : "—"
      const claimsPaid = summary?.claimsApprovedTotal != null ? `GHS ${summary.claimsApprovedTotal.toLocaleString()}` : "—"
      setHealthStats([
        { label: "Total Members", value: String(members.length), color: "text-blue-600" },
        { label: "Pending Claims", value: String(pending.length), color: "text-orange-600" },
        { label: "Monthly Revenue", value: revenue, color: "text-green-600" },
        { label: "Claims Paid (This month)", value: claimsPaid, color: "text-purple-600" },
      ])
    }).catch(() => {})
  }, [])

  const handleViewClaim = (claim: any) => {
    setSelectedClaim(claim)
    setViewMode('claim-details')
  }

  const handleViewProfile = (member: any) => {
    setSelectedMember(member)
    setViewMode('member-details')
  }

  if (viewMode === 'claim-details' && selectedClaim) {
    return (
      <div className="flex flex-col min-h-screen bg-background text-foreground">
        <Topbar />
        <div className="p-8">
          <ClaimDetails 
            claim={selectedClaim} 
            onBack={() => {
              setViewMode(selectedMember ? 'member-details' : 'list')
              setSelectedClaim(null)
            }} 
          />
        </div>
      </div>
    )
  }

  if (viewMode === 'member-details' && selectedMember) {
    return (
      <div className="flex flex-col min-h-screen bg-background text-foreground">
        <Topbar />
        <div className="p-8">
          <MemberProfile 
            member={selectedMember} 
            onBack={() => {
              setViewMode('list')
              setSelectedMember(null)
            }}
            onViewClaim={handleViewClaim}
          />
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Topbar />

      <div className="p-8 space-y-8">
        {/* Stats Row */}
        <div className="grid grid-cols-4 gap-6">
          {healthStats.map((stat, i) => (
            <Card key={i} className="border border-border/40 shadow-none rounded-2xl bg-white">
              <CardContent className="p-6">
                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">{stat.label}</p>
                <h3 className={`text-2xl font-black ${stat.color}`}>{stat.value}</h3>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Tabs */}
        <Tabs defaultValue="plans" className="w-full">
          <TabsList className="bg-transparent border-b border-border/40 w-full justify-start rounded-none h-auto p-0 mb-8 overflow-x-auto no-scrollbar">
            <TabsTrigger value="plans" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none font-black text-[10px] uppercase tracking-wider px-8 py-4">Plans Administration</TabsTrigger>
            <TabsTrigger value="claims" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none font-black text-[10px] uppercase tracking-wider px-8 py-4">Claims Processing</TabsTrigger>
            <TabsTrigger value="financial" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none font-black text-[10px] uppercase tracking-wider px-8 py-4">Financial Management</TabsTrigger>
            <TabsTrigger value="members" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none font-black text-[10px] uppercase tracking-wider px-8 py-4">Members Management</TabsTrigger>
          </TabsList>

          <TabsContent value="plans" className="mt-0 outline-none animate-in fade-in slide-in-from-bottom-2 duration-300">
            <PlansAdministration />
          </TabsContent>
          <TabsContent value="claims" className="mt-0 outline-none animate-in fade-in slide-in-from-bottom-2 duration-300">
            <ClaimsProcessing onViewDetails={handleViewClaim} />
          </TabsContent>
          <TabsContent value="financial" className="mt-0 outline-none animate-in fade-in slide-in-from-bottom-2 duration-300">
            <FinancialManagement />
          </TabsContent>
          <TabsContent value="members" className="mt-0 outline-none animate-in fade-in slide-in-from-bottom-2 duration-300">
            <MembersManagement onViewProfile={handleViewProfile} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
