"use client"

import { Progress } from "@/components/ui/progress"
import { Search, ChevronDown } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

export function ProgramActivitiesTab() {
  const activities = [
    {
      title: "Baseline Assessment",
      period: "Week 1 - 2",
      percentage: 100,
      count: "234/234 Completed"
    },
    {
      title: "Active Monitoring",
      period: "Week 3 - 6",
      percentage: 100,
      count: "234/234 Completed"
    },
    {
      title: "Optimization",
      period: "Week 7 - 10",
      percentage: 100,
      count: "234/234 Completed"
    },
    {
      title: "Program Completion",
      period: "Week 11 - 12",
      percentage: 100,
      count: "234/234 Completed"
    }
  ]

  return (
    <div className="space-y-6">
      {/* Filters (matching the design) */}
      <div className="flex items-center justify-between">
        <div className="relative w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input className="pl-9 bg-white border-gray-200" placeholder="Search user" />
        </div>
        <div className="flex items-center gap-3">
           <Button variant="outline" className="border-gray-200 text-gray-600 gap-2">
             All Participants
             <ChevronDown className="w-4 h-4 text-gray-400" />
           </Button>
           <Button variant="outline" className="border-gray-200 text-gray-600 gap-2">
             All Progress Levels
             <ChevronDown className="w-4 h-4 text-gray-400" />
           </Button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 p-8 space-y-8">
        <div>
          <h3 className="text-lg font-bold text-gray-900">Weekly Activities Timeline</h3>
          <p className="text-sm text-gray-500">Track completion rates across program activities</p>
        </div>

        <div className="space-y-8">
          {activities.map((activity, i) => (
            <div key={i} className="space-y-3">
              <div className="flex items-end justify-between">
                <div>
                  <h4 className="font-bold text-gray-900">{activity.title}</h4>
                  <p className="text-xs text-gray-500 font-medium">{activity.period}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-gray-900">{activity.percentage}%</p>
                  <p className="text-xs text-gray-500">{activity.count}</p>
                </div>
              </div>
              <Progress value={activity.percentage} className="h-2 bg-gray-100" indicatorClassName="bg-green-500" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
