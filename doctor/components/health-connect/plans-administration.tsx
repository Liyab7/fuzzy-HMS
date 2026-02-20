"use client"

import * as React from "react"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CreatePlanModal } from "./create-plan-modal"
import { api } from "@/lib/api"

interface PlanRow {
  _id?: string
  name?: string
  premium?: number
  coverageAmount?: number
}

export function PlansAdministration() {
  const [isModalOpen, setIsModalOpen] = React.useState(false)
  const [plans, setPlans] = React.useState<PlanRow[]>([])

  React.useEffect(() => {
    api.get<PlanRow[]>("/health-connect/plans").then((r) => setPlans(Array.isArray(r.data) ? r.data : [])).catch(() => setPlans([]))
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-black text-foreground uppercase tracking-wider">Membership Plans</h3>
        <Button 
          onClick={() => setIsModalOpen(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl px-6 h-11 shadow-none text-sm uppercase tracking-widest"
        >
          <Plus className="w-4 h-4 mr-2" />
          Create New Plan
        </Button>
      </div>

      <div className="space-y-4">
        {plans.length === 0 && (
          <div className="p-12 text-center text-muted-foreground">No plans found</div>
        )}
        {plans.map((plan) => (
          <Card key={plan._id} className="border border-border/40 shadow-none rounded-2xl bg-white overflow-hidden group hover:border-primary/20 transition-all">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h4 className="font-black text-base text-foreground mb-1">{plan.name || "—"}</h4>
                  <p className="text-xl font-black text-green-600 leading-none">GHS {(plan.premium ?? 0).toFixed(0)}/Month</p>
                </div>
                <Badge variant="outline" className="bg-blue-50 text-blue-600 border-none px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider">
                  Plan
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-8 mb-6">
                <div>
                  <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1.5">Coverage Limit</p>
                  <p className="text-sm font-black text-foreground">GHS {(plan.coverageAmount ?? 0).toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1.5">Family Config</p>
                  <p className="text-sm font-black text-foreground">—</p>
                </div>
              </div>

              <Button 
                variant="outline" 
                className="w-full border-border/60 hover:bg-muted/30 font-black text-[10px] uppercase tracking-widest h-10 rounded-xl"
              >
                Edit Plan
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <CreatePlanModal isOpen={isModalOpen} onOpenChange={setIsModalOpen} />
    </div>
  )
}
