"use client"

import * as React from "react"
import { api } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { ChevronLeft } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

import { ParticipantOverviewTab } from "@/components/views/participant-overview-tab"
import { ParticipantActivitiesTab } from "@/components/views/participant-activities-tab"

import { ParticipantHealthMetricsTab } from "@/components/views/participant-health-metrics-tab"

interface ParticipantDetailsViewProps {
  participantId?: string
  onBack: () => void
}

interface ParticipantData {
  _id?: string
  firstName?: string
  lastName?: string
  email?: string
  phone?: string
  dateOfBirth?: string
  gender?: string
  createdAt?: string
}

export function ParticipantDetailsView({ participantId, onBack }: ParticipantDetailsViewProps) {
  const [activeTab, setActiveTab] = React.useState("overview")
  const [participant, setParticipant] = React.useState<ParticipantData | null>(null)
  React.useEffect(() => {
    if (participantId) {
      api.get<ParticipantData>(`/users/${participantId}`)
        .then((r) => setParticipant(r.data || null))
        .catch(() => setParticipant(null))
    } else {
      setParticipant(null)
    }
  }, [participantId])

  const renderTabContent = () => {
    switch (activeTab) {
      case "overview":
        return <ParticipantOverviewTab />
      case "activities & tasks":
        return <ParticipantActivitiesTab />
      case "health metrics":
        return <ParticipantHealthMetricsTab />
      default:
        return null
    }
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start gap-4">
        <Button variant="ghost" size="icon" className="h-8 w-8 -mt-1 text-gray-400 hover:text-gray-900" onClick={onBack}>
          <ChevronLeft className="w-6 h-6" />
        </Button>
        <div className="flex-1 space-y-6">
          {/* User Profile Info */}
          <div className="flex items-start gap-4">
            <Avatar className="w-16 h-16 bg-blue-500">
               <AvatarFallback className="bg-blue-500 text-white text-xl font-bold">
                 {participant ? [participant.firstName?.[0], participant.lastName?.[0]].filter(Boolean).join("").slice(0, 2).toUpperCase() || "?" : "—"}
               </AvatarFallback>
            </Avatar>
            <div className="space-y-1">
              <div className="flex items-center gap-3">
                <h1 className="text-xl font-bold text-gray-900">{participant ? [participant.firstName, participant.lastName].filter(Boolean).join(" ") || "Participant" : "Participant"}</h1>
                <Badge className="bg-green-100 text-green-700 hover:bg-green-100 border-none rounded-full px-2 py-0.5 text-[10px] font-bold uppercase min-w-0 shadow-none">
                  On Track
                </Badge>
              </div>
              <p className="text-xs text-gray-500 font-medium">
                {participant?.dateOfBirth ? `${Math.floor((Date.now() - new Date(participant.dateOfBirth).getTime()) / (365.25 * 24 * 60 * 60 * 1000))} Years` : "—"} • {participant?.gender?.charAt(0)?.toUpperCase() || "—"} • Enrolled {participant?.createdAt ? new Date(participant.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—"}
              </p>
              <div className="flex items-center gap-4 text-xs text-gray-500">
                 <span>{participant?.phone || "—"}</span>
                 <span>{participant?.email || "—"}</span>
                 <span className="text-gray-400">Last activity: —</span>
              </div>
            </div>
          </div>

          {/* Progress Metrics */}
          <div className="grid grid-cols-4 gap-12 border-t border-gray-100 pt-6">
             <div className="space-y-2">
               <div className="flex justify-between text-xs font-medium">
                 <span className="text-gray-500">Program Progress</span>
                 <span className="text-gray-900">50%</span>
               </div>
               <Progress value={50} className="h-1.5 bg-gray-100" indicatorClassName="bg-green-500" />
               <p className="text-[10px] text-gray-400">week 2 of 12</p>
             </div>

             <div className="space-y-1">
               <p className="text-[10px] text-gray-500 font-medium">Points Earned</p>
               <p className="font-bold text-gray-900">200</p>
               <p className="text-[10px] text-gray-400">of 500 total</p>
             </div>

             <div className="space-y-1">
               <p className="text-[10px] text-gray-500 font-medium">BP Improvement</p>
               <p className="font-bold text-gray-900">17/13</p>
               <p className="text-[10px] text-gray-400">mmHg reduction</p>
             </div>

             <div className="space-y-1">
               <p className="text-[10px] text-gray-500 font-medium">Medication Adherence</p>
               <p className="font-bold text-gray-900">50%</p>
               <p className="text-[10px] text-gray-400">above target 50%</p>
             </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
          <div className="flex gap-8">
            {["Overview", "Activities & Tasks", "Health Metrics"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab.toLowerCase())}
                className={`pb-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === tab.toLowerCase()
                    ? "border-green-500 text-green-600"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
      </div>

      {/* Tab Content */}
      <div className="max-w-4xl">
        {renderTabContent()}
      </div>
    </div>
  )
}
