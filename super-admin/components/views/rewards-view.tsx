"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Pencil, Trash2 } from "lucide-react"
import { api } from "@/lib/api"

interface RewardRow {
  _id?: string
  name?: string
  description?: string
  pointsRequired?: number
  isActive?: boolean
}

interface RewardsViewProps {
  onCreateReward: () => void
  refreshKey?: number
}

export function RewardsView({ onCreateReward, refreshKey }: RewardsViewProps) {
  const [rewards, setRewards] = React.useState<RewardRow[]>([])

  React.useEffect(() => {
    api.get<RewardRow[]>("/wellness/rewards").then((r) => setRewards(Array.isArray(r.data) ? r.data : [])).catch(() => setRewards([]))
  }, [refreshKey])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900">Available Rewards</h2>
        <Button onClick={onCreateReward} className="bg-primary hover:bg-primary/90 text-primary-foreground font-medium rounded-lg px-6">
          Create Reward
        </Button>
      </div>

      <div className="space-y-4">
        {rewards.length === 0 && <p className="text-sm text-gray-500">No rewards yet</p>}
        {rewards.map((reward) => (
          <div key={reward._id} className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm flex items-center justify-between">
            <div className="flex items-center gap-4">
              <h3 className="font-bold text-gray-900">{reward.name || "—"}</h3>
              <Badge variant="secondary" className="bg-orange-50 text-orange-600 hover:bg-orange-50 border-none font-medium">
                {reward.pointsRequired ?? 0} Points
              </Badge>
              <Badge className={`border-none font-medium uppercase text-[10px] ${reward.isActive !== false ? "bg-blue-100 text-blue-600 hover:bg-blue-100" : "bg-gray-100 text-gray-600"}`}>
                {reward.isActive !== false ? "Active" : "Inactive"}
              </Badge>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-blue-500 hover:bg-blue-50">
                <Pencil className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-red-500 hover:bg-red-50">
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
