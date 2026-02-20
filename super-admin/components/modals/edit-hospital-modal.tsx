"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Card, CardContent } from "@/components/ui/card"
import { Check, Info } from "lucide-react"
import { cn } from "@/lib/utils"

interface EditHospitalModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  hospital: any
}

export function EditHospitalModal({ open, onOpenChange, hospital }: EditHospitalModalProps) {
  const [step, setStep] = React.useState(1)

  const nextStep = () => setStep((s) => Math.min(s + 1, 4))
  const prevStep = () => setStep((s) => Math.max(s - 1, 1))

  const renderTitle = () => {
    if (step === 1) return "Edit Profile"
    return "Edit"
  }

  const renderStep = () => {
    switch (step) {
      case 1:
        return <HospitalInformation onNext={nextStep} onBack={() => onOpenChange(false)} hospital={hospital} />
      case 2:
        return <HospitalAdministration onNext={nextStep} onBack={prevStep} />
      case 3:
        return <PricingTiersConfiguration onNext={nextStep} onBack={prevStep} />
      case 4:
        return <ReviewAndConfirm hospital={hospital} onSave={() => onOpenChange(false)} onBack={prevStep} />
      default:
        return null
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[700px] p-0 gap-0 border-none rounded-lg overflow-hidden shadow-2xl">
        <DialogHeader className="p-8 pb-4 relative bg-white border-b border-gray-50">
          <DialogTitle className="text-[18px] font-bold text-gray-900">{renderTitle()}</DialogTitle>
          <p className="text-[12px] text-gray-400 font-medium">step {step} of 4</p>
        </DialogHeader>

        <div className="p-8 bg-white max-h-[85vh] overflow-y-auto">
          {renderStep()}
        </div>
      </DialogContent>
    </Dialog>
  )
}

function HospitalInformation({ onNext, onBack, hospital }: { onNext: () => void, onBack: () => void, hospital: any }) {
  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <h3 className="text-[14px] font-bold text-gray-800">Hospital Information</h3>
        
        <div className="space-y-1.5">
          <Label className="text-[12px] font-bold text-gray-500 uppercase tracking-tight">Hospital Name *</Label>
          <Input defaultValue={hospital?.name} className="h-10 text-[13px]" />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-[12px] font-bold text-gray-500 uppercase tracking-tight">City *</Label>
            <Input defaultValue={hospital?.location} className="h-10 text-[13px]" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-[12px] font-bold text-gray-500 uppercase tracking-tight">Region *</Label>
            <Select defaultValue="greater-accra">
              <SelectTrigger className="h-10 text-[13px]">
                <SelectValue placeholder="Select Region" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="greater-accra">Greater Accra</SelectItem>
                <SelectItem value="ashanti">Ashanti</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label className="text-[12px] font-bold text-gray-500 uppercase tracking-tight">Street Address *</Label>
          <Input defaultValue="Accra, Spintex road avenue" className="h-10 text-[13px]" />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-[12px] font-bold text-gray-500 uppercase tracking-tight">Phone Number *</Label>
            <Input defaultValue="+233 23 456 3456" className="h-10 text-[13px]" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-[12px] font-bold text-gray-500 uppercase tracking-tight">Email Address *</Label>
            <Input defaultValue="premiercarecentral@gmail.com" className="h-10 text-[13px]" />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label className="text-[12px] font-bold text-gray-500 uppercase tracking-tight">Hospital Capacity *</Label>
          <Input defaultValue={hospital?.members} className="h-10 text-[13px]" />
        </div>

        <div className="space-y-1.5">
          <Label className="text-[12px] font-bold text-gray-500 uppercase tracking-tight">Website (Optional)</Label>
          <Input placeholder="https://" className="h-10 text-[13px]" />
        </div>
      </div>

      <div className="flex items-center justify-between pt-4">
        <Button variant="outline" onClick={onBack} className="bg-gray-50 text-gray-400 font-bold px-8">Back</Button>
        <Button onClick={onNext} className="bg-[#22C55E] hover:bg-green-600 text-white font-bold px-8">Next</Button>
      </div>
    </div>
  )
}

function HospitalAdministration({ onNext, onBack }: { onNext: () => void, onBack: () => void }) {
  return (
    <div className="space-y-8">
      <div className="space-y-6">
        <div className="p-4 bg-orange-50 border border-orange-100 rounded-md">
          <p className="text-[11px] text-orange-600 font-bold leading-relaxed">
            Administrator Change Notice: <br/>
            Changing the administrator email will revoke current access and send new credentials to the updated email address.
          </p>
        </div>

        <div className="space-y-4">
          <h3 className="text-[14px] font-bold text-gray-800">Hospital Administrator</h3>
          
          <div className="space-y-1.5">
            <Label className="text-[12px] font-bold text-gray-500 uppercase tracking-tight">Admin Full Name *</Label>
            <Input className="h-10 text-[13px]" />
          </div>

          <div className="space-y-1.5">
            <Label className="text-[12px] font-bold text-gray-500 uppercase tracking-tight">Admin Email *</Label>
            <Input className="h-10 text-[13px]" />
            <p className="text-[11px] text-gray-400 font-medium tracking-tight">Login credentials will be sent to this email</p>
          </div>

          <div className="space-y-1.5">
            <Label className="text-[12px] font-bold text-gray-500 uppercase tracking-tight">Admin Phone Number *</Label>
            <Input className="h-10 text-[13px]" />
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-[14px] font-bold text-gray-800">Medical Specialties Offered</h3>
          <div className="grid grid-cols-2 gap-4">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div key={i} className="flex items-center space-x-3 p-4 border border-gray-100 rounded-md">
                <Checkbox id={`specialty-${i}`} checked={i <= 4} />
                <Label htmlFor={`specialty-${i}`} className="text-[13px] font-bold text-gray-600">General Medicine</Label>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between pt-4">
        <Button variant="outline" onClick={onBack} className="bg-gray-50 text-gray-400 font-bold px-8">Back</Button>
        <Button onClick={onNext} className="bg-[#22C55E] hover:bg-green-600 text-white font-bold px-8">Next</Button>
      </div>
    </div>
  )
}

function PricingTiersConfiguration({ onNext, onBack }: { onNext: () => void, onBack: () => void }) {
  const tiers = [
    { title: "Individual Basic Tier", description: "Entry-level coverage for routine care", price: "50" },
    { title: "Individual Premium Tier", description: "Full coverage including specialized care for individual", price: "100" },
    { title: "Family Standard Tier", description: "Comprehensive coverage for routine care for family", price: "150" },
    { title: "Family Premium Tier", description: "Full coverage including specialized care for family", price: "200" }
  ]

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <h3 className="text-[14px] font-bold text-gray-800">Pricing Tiers Configuration</h3>
        <p className="text-[11px] text-gray-500 font-medium mb-6">Configure which HealthConnect pricing tiers are available to members at this hospital. You can enable multiple tiers and customize pricing.</p>
        
        <div className="space-y-3">
          {tiers.map((tier) => (
            <div key={tier.title} className="p-5 border border-blue-100 bg-blue-50/10 rounded-lg flex flex-col gap-4">
              <div className="flex items-start gap-3">
                <Checkbox checked className="mt-1" />
                <div className="flex flex-col gap-0.5">
                  <span className="text-[13px] font-bold text-gray-900">{tier.title}</span>
                  <span className="text-[11px] text-gray-400 font-medium">{tier.description}</span>
                </div>
              </div>
              <div className="flex flex-col gap-2 pl-7 max-w-[200px]">
                <Label className="text-[11px] font-bold text-gray-400 uppercase">Monthly Price (GHS)</Label>
                <div className="space-y-1">
                  <Input defaultValue={tier.price} className="h-9 text-[13px] font-bold text-gray-700" />
                  <p className="text-[10px] text-gray-400">Default: GHS 50</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="p-4 bg-blue-50/50 border border-blue-100 rounded-md flex gap-3">
          <Info className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
          <p className="text-[11px] text-blue-500 font-bold leading-relaxed">
            Note: All tiers are pricing tax included. Changing prices will affect new enrollments only. Existing members will retain their current pricing.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between pt-4">
        <Button variant="outline" onClick={onBack} className="bg-gray-50 text-gray-400 font-bold px-8">Back</Button>
        <Button onClick={onNext} className="bg-[#22C55E] hover:bg-green-600 text-white font-bold px-8">Next</Button>
      </div>
    </div>
  )
}

function ReviewAndConfirm({ hospital, onSave, onBack }: { hospital?: any, onSave: () => void, onBack: () => void }) {
  const locationStr = hospital?.address ? [hospital.address.city, hospital.address.state].filter(Boolean).join(", ") : (hospital?.location || "—")
  const adminName = hospital?.admin ? [hospital.admin.firstName, hospital.admin.lastName].filter(Boolean).join(" ") : "—"
  const adminEmail = hospital?.admin?.email || "—"
  const adminPhone = (hospital?.admin as { phone?: string })?.phone || "—"
  return (
    <div className="space-y-8">
      <div className="flex flex-col items-center justify-center py-6 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-green-50 flex items-center justify-center shadow-inner">
          <Check className="w-6 h-6 text-[#22C55E]" />
        </div>
        <div className="space-y-1">
          <h3 className="text-[18px] font-bold text-gray-900">Review & Confirm</h3>
          <p className="text-[12px] text-gray-500 font-medium">Please review the information before saving changes</p>
        </div>
      </div>

      <div className="space-y-6">
        <Card className="border border-gray-100 shadow-none rounded-lg bg-gray-50/30">
          <CardContent className="p-6 space-y-8">
            <div className="grid grid-cols-2 gap-y-8">
              <ReviewItem label="Name" value={hospital?.name || "—"} />
              <ReviewItem label="Location" value={locationStr} />
              <ReviewItem label="Phone" value={hospital?.phone || "—"} />
              <ReviewItem label="Email" value={hospital?.email || "—"} />
              <ReviewItem label="Capacity" value={hospital?.capacity ? `${hospital.capacity} beds` : "—"} />
            </div>
          </CardContent>
        </Card>

        <Card className="border border-gray-100 shadow-none rounded-lg bg-gray-50/30">
          <CardContent className="p-6 grid grid-cols-2 gap-y-8">
            <ReviewItem label="Admin Name" value={adminName} />
            <ReviewItem label="Admin Email" value={adminEmail} />
            <ReviewItem label="Admin Phone" value={adminPhone} />
          </CardContent>
        </Card>

        <Card className="border border-gray-100 shadow-none rounded-lg bg-gray-50/30">
          <CardContent className="p-6 space-y-6">
            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-tight">Configuration</span>
            <div className="space-y-4">
              <span className="text-[12px] font-bold text-gray-600">Pricing Tier</span>
              <div className="flex flex-wrap gap-x-8 gap-y-4">
                {[
                  { label: "Individual Basic", value: "50/month" },
                  { label: "Individual Premium", value: "100/month" },
                  { label: "Family Standard", value: "150/month" },
                  { label: "Family Premium", value: "200/month" }
                ].map(p => (
                  <div key={p.label} className="flex items-center gap-2">
                    <span className="text-[13px] font-bold text-gray-700">{p.label} - {p.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="p-4 bg-blue-50/50 border border-blue-100 rounded-md">
          <p className="text-[11px] text-blue-500 font-bold leading-relaxed">
            Note: Once created, login credentials will be sent to the administrator's email. The hospital will be instantly active in the system.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between pt-4">
        <Button variant="outline" onClick={onBack} className="bg-gray-50 text-gray-400 font-bold px-8">Back</Button>
        <Button onClick={onSave} className="bg-[#22C55E] hover:bg-green-600 text-white font-bold px-8">Save Changes</Button>
      </div>
    </div>
  )
}

function ReviewItem({ label, value }: { label: string, value: string }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-[11px] font-bold text-gray-400 uppercase tracking-tight">{label}</span>
      <span className="text-[13px] font-bold text-gray-800">{value}</span>
    </div>
  )
}
