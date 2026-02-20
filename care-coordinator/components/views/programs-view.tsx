"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Eye, Pencil, Trash2, Users, Calendar, Trophy } from "lucide-react"
import { Progress } from "@/components/ui/progress"
import { api } from "@/lib/api"

interface ProgramsViewProps {
  onCreateProgram: () => void
  onViewDetails: (program: ProgramRow) => void
  refreshKey?: number
}

interface ProgramRow {
  _id?: string
  name?: string
  startDate?: string
  duration?: number
}

export function ProgramsView({ onCreateProgram, onViewDetails, refreshKey }: ProgramsViewProps) {
  const [programs, setPrograms] = React.useState<ProgramRow[]>([])

  React.useEffect(() => {
    api.get<ProgramRow[]>("/wellness/programs").then((r) => setPrograms(Array.isArray(r.data) ? r.data : [])).catch(() => setPrograms([]))
  }, [refreshKey])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900">Wellness Programs</h2>
        <Button onClick={onCreateProgram} className="bg-primary hover:bg-primary/90 text-primary-foreground font-medium rounded-lg px-6">
          Create Program
        </Button>
      </div>

      <div className="space-y-4">
        {programs.length === 0 && <div className="py-12 text-center text-gray-500">No programs yet</div>}
        {programs.map((program) => (
          <div key={program._id} className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm space-y-6">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <h3 className="font-bold text-gray-900 text-lg">{program.name || "—"}</h3>
                <div className="flex items-center gap-4 text-xs font-medium text-gray-500">
                  <div className="flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" />
                    —
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    {program.duration ? `${program.duration} weeks` : program.startDate ? new Date(program.startDate).toLocaleDateString() : "—"}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Trophy className="w-3.5 h-3.5" />
                    —
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <Button 
                   variant="ghost" 
                   size="icon" 
                   className="h-8 w-8 text-gray-400 hover:text-primary hover:bg-primary/5"
                   onClick={() => onViewDetails(program)}
                >
                  <Eye className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-blue-500 hover:bg-blue-50">
                  <Pencil className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-red-500 hover:bg-red-50">
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <Progress value={45} className="h-2 bg-gray-100" indicatorClassName="bg-primary" />
              <span className="text-xs font-medium text-gray-500 whitespace-nowrap">45% avg completion</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
