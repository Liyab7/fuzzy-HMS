"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { ChevronLeft, Search, ChevronDown } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Progress } from "@/components/ui/progress"
import { api } from "@/lib/api"

import { ProgramActivitiesTab } from "@/components/views/program-activities-tab"
import { ProgramInsightsTab } from "@/components/views/program-insights-tab"

interface ParticipantRow {
  _id?: string
  firstName?: string
  lastName?: string
  email?: string
}

interface ProgramDetailsViewProps {
  program?: { _id?: string; name?: string; startDate?: string; endDate?: string }
  onBack: () => void
  onViewParticipant: (p: ParticipantRow) => void
}

export function ProgramDetailsView({ program, onBack, onViewParticipant }: ProgramDetailsViewProps) {
  const [activeTab, setActiveTab] = React.useState("participants")
  const [participants, setParticipants] = React.useState<ParticipantRow[]>([])
  const [search, setSearch] = React.useState("")

  const programId = program?._id

  React.useEffect(() => {
    if (!programId) return
    api.get<ParticipantRow[]>(`/wellness/programs/${programId}/participants`)
      .then((r) => setParticipants(Array.isArray(r.data) ? r.data : []))
      .catch(() => setParticipants([]))
  }, [programId])

  const getDuration = () => {
    if (!program?.startDate || !program?.endDate) return "—"
    const s = new Date(program.startDate)
    const e = new Date(program.endDate)
    const weeks = Math.round((e.getTime() - s.getTime()) / (7 * 24 * 60 * 60 * 1000))
    return `${weeks} weeks`
  }

  const filtered = participants.filter((p) => {
    const name = [p.firstName, p.lastName].filter(Boolean).join(" ").toLowerCase()
    const email = (p.email || "").toLowerCase()
    const q = search.toLowerCase()
    return !q || name.includes(q) || email.includes(q)
  })

  const renderTabContent = () => {
    switch (activeTab) {
      case "participants":
        return (
          <>
            <div className="flex items-center justify-between">
              <div className="relative w-72">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input className="pl-9 bg-white border-gray-200" placeholder="Search user" value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
              <div className="flex items-center gap-3">
                <Button variant="outline" className="border-none bg-transparent shadow-none text-gray-500 hover:bg-gray-50">All Participants</Button>
                <Button variant="outline" className="border-gray-200 text-gray-600 gap-2">
                  Progress Levels
                  <ChevronDown className="w-4 h-4 text-gray-400" />
                </Button>
              </div>
            </div>

            <div className="bg-white border border-gray-100 rounded-xl overflow-hidden shadow-sm">
              <Table>
                <TableHeader className="bg-gray-50/50">
                  <TableRow className="border-gray-100 hover:bg-transparent">
                    <TableHead className="font-medium text-gray-500 text-xs uppercase tracking-wider">Participants</TableHead>
                    <TableHead className="font-medium text-gray-500 text-xs uppercase tracking-wider">Hospital</TableHead>
                    <TableHead className="font-medium text-gray-500 text-xs uppercase tracking-wider w-[30%]">Progress</TableHead>
                    <TableHead className="font-medium text-gray-500 text-xs uppercase tracking-wider">Points Earned</TableHead>
                    <TableHead className="font-medium text-gray-500 text-xs uppercase tracking-wider">Status</TableHead>
                    <TableHead className="font-medium text-gray-500 text-xs uppercase tracking-wider">Last Activity</TableHead>
                    <TableHead className="font-medium text-gray-500 text-xs uppercase tracking-wider text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center text-gray-500 py-8">No participants</TableCell>
                    </TableRow>
                  )}
                  {filtered.map((p) => {
                    const name = [p.firstName, p.lastName].filter(Boolean).join(" ") || "—"
                    return (
                      <TableRow key={p._id} className="border-gray-50 hover:bg-gray-50/50">
                        <TableCell className="font-bold text-gray-900">{name}</TableCell>
                        <TableCell className="text-gray-500 font-medium text-xs">—</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Progress value={0} className="h-1.5 flex-1 bg-gray-100" indicatorClassName="bg-primary" />
                            <span className="text-xs text-gray-400 w-8">—</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-gray-500 font-medium text-xs">—</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="border-none font-medium text-[10px] px-2 uppercase tracking-wide bg-green-50 text-green-600">
                            Enrolled
                          </Badge>
                        </TableCell>
                        <TableCell className="text-gray-500 text-xs">—</TableCell>
                        <TableCell className="text-right">
                          <button className="text-blue-500 text-xs font-bold hover:underline" onClick={() => onViewParticipant(p)}>
                            View Details
                          </button>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          </>
        )
      case "activities & tasks":
        return <ProgramActivitiesTab />
      case "health insights":
        return <ProgramInsightsTab />
      default:
        return null
    }
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="h-6 w-6 -ml-2 text-gray-400 hover:text-gray-900" onClick={onBack}>
              <ChevronLeft className="w-5 h-5" />
            </Button>
            <h1 className="text-xl font-bold text-gray-900">{program?.name || "—"}</h1>
            <Badge className="bg-green-100 text-green-700 hover:bg-green-100 border-none rounded-full px-2 py-0.5 text-xs font-medium uppercase min-w-0 shadow-none">
              Active
            </Badge>
          </div>
          <p className="text-sm text-gray-500 font-medium pl-6">{getDuration()}</p>
        </div>
        <Button variant="outline" className="text-gray-600 border-gray-200">
          Export Report
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-6">
        <StatsCard label="Enrolled" value={programId ? String(participants.length) : "—"} />
        <StatsCard label="Avg Completion" value="—" />
        <StatsCard label="Total Points" value="—" />
        <StatsCard label="Dropout Rate" value="—" />
      </div>

      {/* Content Area */}
      <div className="space-y-6">
        {/* Tabs */}
        <div className="border-b border-gray-200">
          <div className="flex gap-8">
            {["Participants", "Activities & Tasks", "Health Insights"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab.toLowerCase())}
                className={`pb-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === tab.toLowerCase()
                    ? "border-primary text-primary"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {renderTabContent()}
      </div>
    </div>
  )
}

function StatsCard({ label, value }: { label: string; value: string }) {
  return (
    <Card className="shadow-sm border-gray-100">
      <CardContent className="p-6 space-y-2">
        <p className="text-sm font-medium text-gray-500">{label}</p>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
      </CardContent>
    </Card>
  )
}
