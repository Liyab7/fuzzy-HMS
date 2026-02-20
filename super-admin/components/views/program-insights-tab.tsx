"use client"

import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"

export function ProgramInsightsTab() {
  return (
    <div className="space-y-8">
      {/* Recent Activity Metrics */}
      <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-6">
        <h3 className="font-bold text-gray-900">Recent Activity</h3>
        <div className="grid grid-cols-3 gap-6">
          <InsightCard 
            label="Avg BP Reduction" 
            value="12/8 mmHg" 
            className="bg-green-50/50 border-green-100"
            labelColor="text-green-700"
          />
          <InsightCard 
            label="Medication Adherence" 
            value="76%" 
            className="bg-blue-50/50 border-blue-100"
            labelColor="text-blue-700"
          />
          <InsightCard 
            label="Avg Weight Loss" 
            value="2.4 kg" 
            className="bg-purple-50/50 border-purple-100"
            labelColor="text-purple-700"
          />
        </div>
      </div>

      {/* Engagement Metrics */}
      <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-6">
        <h3 className="font-bold text-gray-900">Engagement Metrics</h3>
        <div className="space-y-6">
          <MetricBar label="Active Participants" value={82} color="bg-green-500" />
          <MetricBar label="Check-ins" value={85} color="bg-blue-500" />
          <MetricBar label="Task Completion" value={60} color="bg-orange-500" />
        </div>
      </div>

      {/* Risk Factors */}
      <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-6">
        <h3 className="font-bold text-gray-900">Risk Factors Identified</h3>
        <div className="space-y-4">
          <RiskCard 
            message="18 Participants with declining engagement"
            subtext="Last activities more than 7 days ago"
            actionLabel="Send Reminder"
            type="warning"
          />
          <RiskCard 
            message="5 participants with elevated BP readings"
            subtext="Requires immediate follow-up"
            actionLabel="Contact Now"
            type="danger"
          />
        </div>
      </div>
    </div>
  )
}

function InsightCard({ label, value, className, labelColor }: { label: string, value: string, className?: string, labelColor?: string }) {
  return (
    <div className={`p-4 rounded-xl border ${className}`}>
      <p className={`text-sm font-medium mb-1 ${labelColor}`}>{label}</p>
      <p className="text-xl font-bold text-gray-900">{value}</p>
    </div>
  )
}

function MetricBar({ label, value, color }: { label: string, value: number, color: string }) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm font-medium">
        <span className="text-gray-600">{label}</span>
        <span className="text-gray-900">{value}%</span>
      </div>
      <Progress value={value} className="h-2 bg-gray-100" indicatorClassName={color} />
    </div>
  )
}

function RiskCard({ message, subtext, actionLabel, type }: { message: string, subtext: string, actionLabel: string, type: 'warning' | 'danger' }) {
  const styles = type === 'warning' 
    ? "bg-orange-50/50 border-orange-100" 
    : "bg-red-50/50 border-red-100"

  return (
    <div className={`p-4 rounded-xl border flex items-center justify-between ${styles}`}>
      <div>
        <p className="font-medium text-gray-900 text-sm">{message}</p>
        <p className="text-xs text-gray-500 mt-0.5">{subtext}</p>
      </div>
      <Button variant="outline" className="bg-white text-xs font-bold border-gray-200 hover:bg-white shadow-sm h-8">
        {actionLabel}
      </Button>
    </div>
  )
}
