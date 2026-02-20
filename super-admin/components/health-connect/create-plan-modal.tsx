"use client"

import * as React from "react"
import { X, Check } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Checkbox } from "@/components/ui/checkbox"

interface CreatePlanModalProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
}

const benefits = [
  { id: "outpatient", label: "Outpatient Services", sub: "Consultations and check-ups" },
  { id: "inpatient", label: "Inpatient Services", sub: "Hospital admissions" },
  { id: "meds", label: "Medications", sub: "Prescription drugs" },
  { id: "lab", label: "Laboratory Tests", sub: "Diagnostic tests" },
  { id: "dental", label: "Dental Care", sub: "Dental services" },
  { id: "optical", label: "Optical Care", sub: "Eye care and glasses" },
  { id: "specialist", label: "Specialist Consultations", sub: "Access to specialists" },
]

export function CreatePlanModal({ isOpen, onOpenChange }: CreatePlanModalProps) {
  const [planType, setPlanType] = React.useState("")
  const [price, setPrice] = React.useState("")
  const [coverageLimit, setCoverageLimit] = React.useState("")
  const [selectedBenefits, setSelectedBenefits] = React.useState<Record<string, boolean>>({})

  const summaryPrice = price.trim() ? (price.trim().startsWith("GHS") ? price.trim() : `GHS ${price.trim()}`) : "—"
  const summaryCoverage = coverageLimit.trim() ? (coverageLimit.trim().startsWith("GHS") ? coverageLimit.trim() : `GHS ${coverageLimit.trim()}`) : "—"
  const summaryPlanType = planType === "individual" ? "Individual" : planType === "family" ? "Family" : "—"
  const includedBenefitLabels = benefits.filter((b) => selectedBenefits[b.id]).map((b) => b.label)

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className="max-w-2xl p-0 overflow-hidden border-none shadow-2xl rounded-2xl">
        <DialogHeader className="p-6 pb-2 border-b border-border/40">
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-xl font-black">Create New Plan</DialogTitle>
              <p className="text-sm text-muted-foreground font-medium mt-1">Set up a new membership plan for HealthConnect</p>
            </div>
            <Button variant="ghost" size="icon" onClick={() => onOpenChange(false)} className="rounded-xl hover:bg-muted/50">
              <X className="w-5 h-5" />
            </Button>
          </div>
        </DialogHeader>

        <ScrollArea className="max-h-[75vh]">
          <div className="p-6 space-y-8">
            {/* Basic Info */}
            <div className="space-y-4">
              <h4 className="text-[10px] font-black text-muted-foreground uppercase tracking-widest border-b border-border/40 pb-2">Basic Information</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-wider px-1">Plan Type *</Label>
                  <Select value={planType} onValueChange={setPlanType}>
                    <SelectTrigger className="bg-white border-border/60 rounded-xl h-11 text-sm font-bold shadow-none">
                      <SelectValue placeholder="Select Plan Type" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border-border/40 shadow-xl">
                      <SelectItem value="individual">Individual</SelectItem>
                      <SelectItem value="family">Family</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-wider px-1">Price *</Label>
                  <Input placeholder="GHS 0.00" className="bg-white border-border/60 rounded-xl h-11 text-sm font-bold shadow-none" value={price} onChange={(e) => setPrice(e.target.value)} />
                </div>
                <div className="col-span-2 space-y-1.5">
                  <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-wider px-1">Coverage Limit (GHS) *</Label>
                  <Input placeholder="Enter limit" className="bg-white border-border/60 rounded-xl h-11 text-sm font-bold shadow-none" value={coverageLimit} onChange={(e) => setCoverageLimit(e.target.value)} />
                </div>
                <div className="col-span-2 space-y-1.5">
                  <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-wider px-1">Plan Description</Label>
                  <Textarea placeholder="Brief description of the plan..." className="bg-white border-border/60 rounded-xl min-h-[80px] text-sm font-medium shadow-none" />
                </div>
              </div>
            </div>

            {/* Coverage Benefits */}
            <div className="space-y-4">
              <h4 className="text-[10px] font-black text-muted-foreground uppercase tracking-widest border-b border-border/40 pb-2">Coverage Benefits</h4>
              <div className="space-y-2">
                {benefits.map((benefit) => (
                  <div key={benefit.id} className="flex items-start space-x-3 p-3 rounded-xl hover:bg-muted/30 transition-colors border border-transparent hover:border-border/40">
                    <Checkbox id={benefit.id} className="mt-1 rounded-md border-border/60 data-[state=checked]:bg-primary data-[state=checked]:border-primary" checked={!!selectedBenefits[benefit.id]} onCheckedChange={(c) => setSelectedBenefits((prev) => ({ ...prev, [benefit.id]: c === true }))} />
                    <div className="space-y-0.5">
                      <Label htmlFor={benefit.id} className="text-sm font-bold text-foreground cursor-pointer">{benefit.label}</Label>
                      <p className="text-[10px] font-medium text-muted-foreground">{benefit.sub}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Plan Summary */}
            <div className="space-y-4">
              <h4 className="text-[10px] font-black text-muted-foreground uppercase tracking-widest border-b border-border/40 pb-2">Plan Summary</h4>
              <div className="grid grid-cols-1 gap-3">
                <div className="bg-green-50 border border-green-100 rounded-xl p-4">
                  <p className="text-[9px] font-black text-green-700 uppercase tracking-widest mb-1">Price</p>
                  <p className="text-lg font-black text-green-700">{summaryPrice}</p>
                </div>
                <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
                  <p className="text-[9px] font-black text-blue-700 uppercase tracking-widest mb-1">Coverage Limit</p>
                  <p className="text-lg font-black text-blue-700">{summaryCoverage}</p>
                </div>
                <div className="bg-purple-50 border border-purple-100 rounded-xl p-4">
                  <p className="text-[9px] font-black text-purple-700 uppercase tracking-widest mb-1">Plan Type</p>
                  <p className="text-lg font-black text-purple-700">{summaryPlanType}</p>
                </div>
              </div>
              
              <div className="p-4 bg-muted/20 rounded-xl space-y-2">
                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Included Benefits:</p>
                <div className="flex flex-wrap gap-2">
                  {includedBenefitLabels.length > 0 ? includedBenefitLabels.map((tag) => (
                    <span key={tag} className="bg-white border border-border/40 text-foreground font-bold text-[9px] uppercase tracking-wider px-2 py-1 rounded-md">{tag}</span>
                  )) : <span className="text-muted-foreground text-xs">—</span>}
                </div>
              </div>
            </div>
          </div>
        </ScrollArea>

        <div className="p-4 border-t border-border/40 bg-muted/5 flex items-center justify-end gap-3">
          <Button variant="ghost" onClick={() => onOpenChange(false)} className="rounded-xl px-8 h-11 font-bold text-[10px] uppercase tracking-widest">
            Cancel
          </Button>
          <Button className="bg-green-600 hover:bg-green-700 text-white rounded-xl px-10 h-11 font-black text-[10px] uppercase tracking-widest">
            Create Plan
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
