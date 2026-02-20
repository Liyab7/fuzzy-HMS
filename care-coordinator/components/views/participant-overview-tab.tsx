"use client"

import { Button } from "@/components/ui/button"
import { CheckCircle } from "lucide-react"

export function ParticipantOverviewTab() {
  return (
    <div className="space-y-6">
      {/* Current Health Status */}
      <h3 className="font-bold text-gray-900">Current Health Status</h3>
      <div className="grid grid-cols-2 gap-6">
        <HealthStatusCard 
          label="Blood Pressure" 
          value="123/82" 
          subtext="Baseline: 145/95"
          className="bg-green-50/50 border-green-100"
        />
        <HealthStatusCard 
          label="Weight" 
          value="82.5 kg" 
          subtext="Baseline: 92.2 kg"
          className="bg-blue-50/50 border-blue-100"
        />
      </div>

      {/* Recent Activities */}
      <div className="bg-white rounded-xl border border-gray-100 p-6">
        <h3 className="font-bold text-gray-900 mb-6">Recent Activities</h3>
        <div>
          <div className="flex items-center justify-between py-4">
            <div className="flex items-center gap-4">
              <CheckCircle className="w-6 h-6 text-green-500" />
              <div>
                <p className="font-bold text-sm text-gray-900">Baseline Assessment</p>
                <p className="text-xs text-gray-500">Week 1-2</p>
              </div>
            </div>
            <span className="font-bold text-sm text-gray-900">+100 <span className="text-xs font-normal text-gray-500">Points</span></span>
          </div>
        </div>
      </div>

      {/* Blood Pressure Trend */}
      <div className="bg-white rounded-xl border border-gray-100 p-6">
         <h3 className="font-bold text-gray-900 mb-6">Blood Pressure Trend</h3>
         <div className="space-y-4">
           <TrendBar date="Feb 19" value="125/83" time="08:30 Am" />
           <TrendBar date="Feb 19" value="125/83" time="08:30 Am" />
         </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
        <h3 className="font-bold text-gray-900">Quick Actions</h3>
        <Button variant="outline" className="w-full justify-start h-12 border-gray-200 text-gray-600 hover:bg-gray-50">
          Send Message
        </Button>
        <Button variant="outline" className="w-full justify-start h-12 border-gray-200 text-gray-600 hover:bg-gray-50">
          Schedule Call
        </Button>
      </div>
    </div>
  )
}

function HealthStatusCard({ label, value, subtext, className }: { label: string, value: string, subtext: string, className: string }) {
  return (
    <div className={`p-6 rounded-xl border ${className}`}>
      <p className="text-sm font-medium text-gray-600 mb-2">{label}</p>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      <p className="text-xs text-gray-400 mt-1">{subtext}</p>
    </div>
  )
}

function TrendBar({ date, value, time }: { date: string, value: string, time: string }) {
  return (
    <div className="flex items-center gap-4 text-xs font-medium text-gray-500">
      <span className="w-12">{date}</span>
      <div className="flex-1 h-8 bg-gray-100 rounded-md relative overflow-hidden">
        <div className="absolute top-0 bottom-0 left-0 bg-green-500 w-[70%] flex items-center px-4 text-white font-bold">
           {value}
        </div>
      </div>
      <span>{time}</span>
    </div>
  )
}
