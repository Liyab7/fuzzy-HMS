"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Header } from "@/components/header"
import { NavBar } from "@/components/nav-bar"
import { OverviewView } from "@/components/views/overview-view"
import { ProgramsView } from "@/components/views/programs-view"
import { ProgramDetailsView } from "@/components/views/program-details-view"
import { CreateProgramModal } from "@/components/modals/create-program-modal"
import { AddTaskModal } from "@/components/modals/add-task-modal"
import { CreateRewardModal } from "@/components/modals/create-reward-modal"
import { UploadResourceModal } from "@/components/modals/upload-resource-modal"
import { ParticipantDetailsView } from "@/components/views/participant-details-view"
import { TasksView } from "@/components/views/tasks-view"
import { RewardsView } from "@/components/views/rewards-view"
import { ResourcesView } from "@/components/views/resources-view"
import { PatientsView } from "@/components/views/patients-view"
import { checkAuth } from "@/lib/api"

export default function DashboardPage() {
  const router = useRouter()
  const [isAuth, setIsAuth] = useState(false)
  const [activeTab, setActiveTab] = useState("Overview")
  const [view, setView] = useState<"list" | "details" | "participant-details">("list")
  const [selectedProgram, setSelectedProgram] = useState<any>(null)
  const [selectedParticipant, setSelectedParticipant] = useState<any>(null)
  
  const [programModalOpen, setProgramModalOpen] = useState(false)
  const [taskModalOpen, setTaskModalOpen] = useState(false)
  const [rewardModalOpen, setRewardModalOpen] = useState(false)
  const [uploadModalOpen, setUploadModalOpen] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)
  const [programsRefreshKey, setProgramsRefreshKey] = useState(0)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    checkAuth().then((ok) => {
      setChecking(false)
      if (!ok) router.push("/login")
      else setIsAuth(true)
    })
  }, [router])

  if (checking || !isAuth) return null

  const handleQuickAction = (action: string) => {
    switch (action) {
      case 'program': setProgramModalOpen(true); break;
      case 'task': setTaskModalOpen(true); break;
      case 'reward': setRewardModalOpen(true); break;
      case 'resource': setUploadModalOpen(true); break;
    }
  }

  const renderContent = () => {
    if (activeTab === "Overview") {
      return <OverviewView onQuickAction={handleQuickAction} />
    }
    
    if (activeTab === "Programs") {
      if (view === "details" && selectedProgram) {
        return (
          <ProgramDetailsView
            program={selectedProgram}
            onBack={() => { setView("list"); setSelectedProgram(null) }}
            onViewParticipant={(p) => { setSelectedParticipant(p); setView("participant-details") }}
          />
        )
      }
      if (view === "participant-details") {
        return <ParticipantDetailsView participant={selectedParticipant} onBack={() => { setView("details"); setSelectedParticipant(null) }} />
      }
      return (
        <ProgramsView
          onCreateProgram={() => setProgramModalOpen(true)}
          onViewDetails={(p) => { setSelectedProgram(p); setView("details") }}
          refreshKey={programsRefreshKey}
        />
      )
    }

    if (activeTab === "Task & Points") {
      return <TasksView onCreateTask={() => setTaskModalOpen(true)} refreshKey={refreshKey} />
    }

    if (activeTab === "Rewards") {
      return <RewardsView onCreateReward={() => setRewardModalOpen(true)} refreshKey={refreshKey} />
    }

    if (activeTab === "Resources") {
      return <ResourcesView onUploadResource={() => setUploadModalOpen(true)} refreshKey={refreshKey} />
    }

    if (activeTab === "Patient") {
      if (view === "participant-details") {
        return <ParticipantDetailsView participant={selectedParticipant} onBack={() => { setView("list"); setSelectedParticipant(null) }} />
      }
      return <PatientsView onViewParticipant={(p) => { setSelectedParticipant(p); setView("participant-details") }} />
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
        setView("list") // Reset view when changing tabs
      }} />
      
      <main className="p-8 space-y-8 max-w-[1600px] mx-auto">
        {renderContent()}
      </main>

      <CreateProgramModal open={programModalOpen} onOpenChange={setProgramModalOpen} onCreated={() => setProgramsRefreshKey((k) => k + 1)} />
      <AddTaskModal open={taskModalOpen} onOpenChange={setTaskModalOpen} onCreated={() => setRefreshKey((k) => k + 1)} />
      <CreateRewardModal open={rewardModalOpen} onOpenChange={setRewardModalOpen} onCreated={() => setRefreshKey((k) => k + 1)} />
      <UploadResourceModal open={uploadModalOpen} onOpenChange={setUploadModalOpen} onCreated={() => setRefreshKey((k) => k + 1)} />
    </div>
  )
}
