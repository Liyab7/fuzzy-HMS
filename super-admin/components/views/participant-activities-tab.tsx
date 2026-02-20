"use client"

import { Badge } from "@/components/ui/badge"

export function ParticipantActivitiesTab() {
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h3 className="font-bold text-gray-900">Complete Activity Timeline</h3>
        <p className="text-sm text-gray-500">All task and milestones for this participant</p>
      </div>

      <div className="space-y-4">
        <ActivityCard 
          title="Baseline Assessment"
          status="Completed"
          week="Week 1 - 2"
          points={50}
          notes="BP 145/95"
        />
        <ActivityCard 
          title="Baseline Assessment"
          status="Pending"
          week="Week 3 - 6"
          points={50}
          notes="BP 145/95"
        />
      </div>
    </div>
  )
}

function ActivityCard({ title, status, week, points, notes }: { title: string, status: 'Completed' | 'Pending', week: string, points: number, notes: string }) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
             <h4 className="font-bold text-gray-900">{title}</h4>
             <Badge variant="outline" className={`border-none ${status === 'Completed' ? 'bg-green-100 text-green-600' : 'bg-orange-100 text-orange-600'}`}>
                {status}
             </Badge>
          </div>
          <p className="text-xs text-gray-500 font-medium">{week}</p>
        </div>
        <div className="text-right">
          <p className="font-bold text-gray-900">+{points}</p>
          <p className="text-xs text-gray-500">Points</p>
        </div>
      </div>

      <div className="bg-gray-50 rounded-lg p-3 text-sm text-gray-600 font-medium">
        Notes: {notes}
      </div>
    </div>
  )
}
