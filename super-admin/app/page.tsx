"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Header } from "@/components/header"
import { NavBar } from "@/components/nav-bar"
import { SuperAdminOverview } from "@/components/views/super-admin-overview"
import { UserManagementView } from "@/components/views/user-management-view"
import { UserDetailsView } from "@/components/views/user-details-view"
import { HospitalManagementView } from "@/components/views/hospital-management-view"
import { HospitalDetailsView } from "@/components/views/hospital-details-view"
import { AnalyticsView } from "@/components/views/analytics-view"
import { ComplianceSecurityView } from "@/components/views/compliance-security-view"
import { AddAdminModal } from "@/components/modals/add-admin-modal"
import { checkAuth } from "@/lib/api"

export default function DashboardPage() {
  const router = useRouter()
  const [isAuth, setIsAuth] = useState(false)
  const [activeTab, setActiveTab] = useState("Overview")
  const [addAdminModalOpen, setAddAdminModalOpen] = useState(false)
  const [usersRefreshKey, setUsersRefreshKey] = useState(0)
  const [selectedUser, setSelectedUser] = useState<any>(null)
  const [selectedHospital, setSelectedHospital] = useState<any>(null)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    checkAuth().then((ok) => {
      setChecking(false)
      if (!ok) router.push("/login")
      else setIsAuth(true)
    })
  }, [router])

  if (checking || !isAuth) return null

  const renderContent = () => {
    if (activeTab === "Overview") {
      return <SuperAdminOverview />
    }
    
    if (activeTab === "User Management") {
      if (selectedUser) {
        return <UserDetailsView user={selectedUser} onBack={() => setSelectedUser(null)} />
      }
      return (
        <UserManagementView 
          key={usersRefreshKey}
          onAddAdmin={() => setAddAdminModalOpen(true)} 
          onViewDetails={(user) => setSelectedUser(user)}
        />
      )
    }

    if (activeTab === "Hospital Management") {
      if (selectedHospital) {
        return <HospitalDetailsView hospital={selectedHospital} onBack={() => setSelectedHospital(null)} />
      }
      return <HospitalManagementView onViewDetails={(hospital) => setSelectedHospital(hospital)} />
    }

    if (activeTab === "Analytics") {
      return <AnalyticsView />
    }

    if (activeTab === "Compliance & Security") {
      return <ComplianceSecurityView />
    }

    return (
      <div className="flex items-center justify-center h-96 text-gray-500">
        Work in progress
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50/50">
      <Header />
      <NavBar activeTab={activeTab} onTabChange={(tab) => {
        setActiveTab(tab)
        setSelectedUser(null) // Reset selection when changing tabs
        setSelectedHospital(null)
      }} />
      
      <main className="p-8 space-y-8 max-w-[1600px] mx-auto">
        {renderContent()}
      </main>

      <AddAdminModal open={addAdminModalOpen} onOpenChange={setAddAdminModalOpen} onCreated={() => setUsersRefreshKey((k) => k + 1)} />
    </div>
  )
}
// Force rebuild Mon Jan  5 05:29:53 PM WAT 2026
