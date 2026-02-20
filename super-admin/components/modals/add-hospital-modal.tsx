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
import { Check } from "lucide-react"
import { api } from "@/lib/api"

interface AddHospitalModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreated?: () => void
}

export interface HospitalFormData {
  hospitalName: string
  city: string
  region: string
  streetAddress: string
  phone: string
  email: string
  capacity: string
  website: string
  adminFullName: string
  adminEmail: string
  adminPhone: string
  specialties: string[]
  pricingTiers: string[]
}

const defaultFormData: HospitalFormData = {
  hospitalName: "",
  city: "",
  region: "",
  streetAddress: "",
  phone: "",
  email: "",
  capacity: "",
  website: "",
  adminFullName: "",
  adminEmail: "",
  adminPhone: "",
  specialties: [],
  pricingTiers: [],
}

const REGIONS = ["Greater Accra", "Ashanti", "Western", "Eastern", "Volta", "Northern", "Central", "Upper East", "Upper West"] as const
const SPECIALTY_OPTIONS = ["General Medicine", "Surgery", "Pediatrics", "Obstetrics", "Cardiology", "Orthopedics", "Neurology", "Dermatology"]
const PRICING_TIERS = ["Individual Basic - GHS 50/Month", "Individual Premium - GHS 50/Month", "Family Standard - GHS 50/Month", "Family Premium - GHS 50/Month"]

export function AddHospitalModal({ open, onOpenChange, onCreated }: AddHospitalModalProps) {
  const [step, setStep] = React.useState(1)
  const [formData, setFormData] = React.useState<HospitalFormData>(defaultFormData)
  const [submitting, setSubmitting] = React.useState(false)
  const [error, setError] = React.useState("")

  const reset = () => {
    setStep(1)
    setFormData(defaultFormData)
    setError("")
  }

  const nextStep = () => setStep((s) => Math.min(s + 1, 4))
  const prevStep = () => setStep((s) => Math.max(s - 1, 1))
  const handleBack = () => {
    if (step === 1) onOpenChange(false)
    else prevStep()
  }

  const updateForm = (updates: Partial<HospitalFormData>) => setFormData((prev) => ({ ...prev, ...updates }))

  const toggleSpecialty = (s: string) => {
    setFormData((prev) => ({
      ...prev,
      specialties: prev.specialties.includes(s) ? prev.specialties.filter((x) => x !== s) : [...prev.specialties, s],
    }))
  }

  const togglePricingTier = (t: string) => {
    setFormData((prev) => ({
      ...prev,
      pricingTiers: prev.pricingTiers.includes(t) ? prev.pricingTiers.filter((x) => x !== t) : [...prev.pricingTiers, t],
    }))
  }

  const renderStep = () => {
    switch (step) {
      case 1:
        return <HospitalInformation formData={formData} updateForm={updateForm} onNext={nextStep} onBack={handleBack} />
      case 2:
        return <HospitalAdministration formData={formData} updateForm={updateForm} toggleSpecialty={toggleSpecialty} onNext={nextStep} onBack={handleBack} />
      case 3:
        return <HealthConnectConfiguration formData={formData} togglePricingTier={togglePricingTier} onNext={nextStep} onBack={handleBack} />
      case 4:
        return <ReviewAndConfirm formData={formData} onBack={handleBack} onSubmit={handleCreate} submitting={submitting} error={error} />
      default:
        return null
    }
  }

  const handleCreate = async () => {
    setError("")
    if (!formData.hospitalName?.trim()) {
      setError("Hospital name is required.")
      return
    }
    if (!formData.adminEmail?.trim()) {
      setError("Admin email is required.")
      return
    }
    setSubmitting(true)
    try {
      const hospitalRes = await api.post<{ _id?: string }>("/hospitals", {
        name: formData.hospitalName.trim(),
        address: {
          street: formData.streetAddress.trim() || undefined,
          city: formData.city.trim() || undefined,
          state: formData.region || undefined,
        },
        phone: formData.phone.trim() || undefined,
        email: formData.email.trim() || undefined,
        website: formData.website.trim() || undefined,
        capacity: formData.capacity ? parseInt(formData.capacity, 10) : undefined,
      })
      const hospitalId = hospitalRes.data?._id
      if (!hospitalId) throw new Error("Hospital created but no ID returned.")

      const parts = formData.adminFullName.trim().split(/\s+/).filter(Boolean)
      const firstName = parts[0] || "Admin"
      const lastName = parts.slice(1).join(" ") || "User"
      const userRes = await api.post<{ _id?: string }>("/users", {
        email: formData.adminEmail.trim(),
        firstName,
        lastName,
        phone: formData.adminPhone.trim() || undefined,
        role: "HOSPITAL_ADMIN",
        hospital: hospitalId,
      })
      const adminId = userRes.data?._id
      if (adminId) {
        await api.post(`/hospitals/${hospitalId}/assign-admin`, { adminId })
      }

      reset()
      onOpenChange(false)
      onCreated?.()
    } catch (err: any) {
      setError(err?.message || "Failed to create hospital.")
    } finally {
      setSubmitting(false)
    }
  }

  React.useEffect(() => {
    if (!open) reset()
  }, [open])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[700px] p-0 gap-0 border-none rounded-lg overflow-hidden shadow-2xl">
        <DialogHeader className="p-8 pb-4 relative bg-white border-b border-gray-50">
          <DialogTitle className="text-[18px] font-bold text-gray-900">Add New Hospital</DialogTitle>
          <p className="text-[12px] text-gray-400 font-medium">step {step} of 4</p>
        </DialogHeader>

        <div className="p-8 bg-white max-h-[85vh] overflow-y-auto">
          {renderStep()}
        </div>
      </DialogContent>
    </Dialog>
  )
}

function HospitalInformation({
  formData,
  updateForm,
  onNext,
  onBack,
}: {
  formData: HospitalFormData
  updateForm: (u: Partial<HospitalFormData>) => void
  onNext: () => void
  onBack: () => void
}) {
  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <h3 className="text-[14px] font-bold text-gray-800">Hospital Information</h3>

        <div className="space-y-1.5">
          <Label className="text-[12px] font-bold text-gray-500 uppercase tracking-tight">Hospital Name *</Label>
          <Input
            placeholder="Enter hospital name"
            value={formData.hospitalName}
            onChange={(e) => updateForm({ hospitalName: e.target.value })}
            className="h-10 text-[13px]"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-[12px] font-bold text-gray-500 uppercase tracking-tight">City *</Label>
            <Input
              placeholder="e.g. Accra"
              value={formData.city}
              onChange={(e) => updateForm({ city: e.target.value })}
              className="h-10 text-[13px]"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-[12px] font-bold text-gray-500 uppercase tracking-tight">Region *</Label>
            <Select value={formData.region} onValueChange={(v) => updateForm({ region: v })}>
              <SelectTrigger className="h-10 text-[13px]">
                <SelectValue placeholder="Select Region" />
              </SelectTrigger>
              <SelectContent>
                {REGIONS.map((r) => (
                  <SelectItem key={r} value={r}>{r}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label className="text-[12px] font-bold text-gray-500 uppercase tracking-tight">Street Address *</Label>
          <Input
            placeholder="eg. Accra, Spintex road avenue"
            value={formData.streetAddress}
            onChange={(e) => updateForm({ streetAddress: e.target.value })}
            className="h-10 text-[13px]"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-[12px] font-bold text-gray-500 uppercase tracking-tight">Phone Number *</Label>
            <Input
              placeholder="+233 23 456 3456"
              value={formData.phone}
              onChange={(e) => updateForm({ phone: e.target.value })}
              className="h-10 text-[13px]"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-[12px] font-bold text-gray-500 uppercase tracking-tight">Email Address *</Label>
            <Input
              placeholder="premiercarecentral@gmail.com"
              value={formData.email}
              onChange={(e) => updateForm({ email: e.target.value })}
              className="h-10 text-[13px]"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label className="text-[12px] font-bold text-gray-500 uppercase tracking-tight">Hospital Capacity *</Label>
          <Input
            placeholder="Enter capacity"
            type="number"
            value={formData.capacity}
            onChange={(e) => updateForm({ capacity: e.target.value })}
            className="h-10 text-[13px]"
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-[12px] font-bold text-gray-500 uppercase tracking-tight">Website (Optional)</Label>
          <Input
            placeholder="https://"
            value={formData.website}
            onChange={(e) => updateForm({ website: e.target.value })}
            className="h-10 text-[13px]"
          />
        </div>
      </div>

      <div className="flex items-center justify-between pt-4">
        <Button variant="outline" onClick={onBack} className="bg-gray-50 text-gray-400 font-bold px-8">Back</Button>
        <Button onClick={onNext} className="bg-[#22C55E] hover:bg-green-600 text-white font-bold px-8">Next</Button>
      </div>
    </div>
  )
}

function HospitalAdministration({
  formData,
  updateForm,
  toggleSpecialty,
  onNext,
  onBack,
}: {
  formData: HospitalFormData
  updateForm: (u: Partial<HospitalFormData>) => void
  toggleSpecialty: (s: string) => void
  onNext: () => void
  onBack: () => void
}) {
  return (
    <div className="space-y-8">
      <div className="space-y-6">
        <div className="space-y-4">
          <h3 className="text-[14px] font-bold text-gray-800">Hospital Administration</h3>

          <div className="space-y-1.5">
            <Label className="text-[12px] font-bold text-gray-500 uppercase tracking-tight">Admin Full Name *</Label>
            <Input
              value={formData.adminFullName}
              onChange={(e) => updateForm({ adminFullName: e.target.value })}
              className="h-10 text-[13px]"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-[12px] font-bold text-gray-500 uppercase tracking-tight">Admin Email *</Label>
            <Input
              value={formData.adminEmail}
              onChange={(e) => updateForm({ adminEmail: e.target.value })}
              className="h-10 text-[13px]"
            />
            <p className="text-[11px] text-gray-400 font-medium">Login credentials will be sent to this email</p>
          </div>

          <div className="space-y-1.5">
            <Label className="text-[12px] font-bold text-gray-500 uppercase tracking-tight">Admin Phone Number *</Label>
            <Input
              value={formData.adminPhone}
              onChange={(e) => updateForm({ adminPhone: e.target.value })}
              className="h-10 text-[13px]"
            />
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-[14px] font-bold text-gray-800">Medical Specialties Offered</h3>
          <div className="grid grid-cols-2 gap-4">
            {SPECIALTY_OPTIONS.map((s) => (
              <div key={s} className="flex items-center space-x-3 p-4 border border-gray-100 rounded-md">
                <Checkbox
                  id={`specialty-${s}`}
                  checked={formData.specialties.includes(s)}
                  onCheckedChange={() => toggleSpecialty(s)}
                />
                <Label htmlFor={`specialty-${s}`} className="text-[13px] font-bold text-gray-600 cursor-pointer">{s}</Label>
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

function HealthConnectConfiguration({
  formData,
  togglePricingTier,
  onNext,
  onBack,
}: {
  formData: HospitalFormData
  togglePricingTier: (t: string) => void
  onNext: () => void
  onBack: () => void
}) {
  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <h3 className="text-[14px] font-bold text-gray-800">HealthConnect Configuration</h3>
        <p className="text-[12px] text-gray-500 font-semibold mb-6">Pricing Tier *</p>

        <div className="grid grid-cols-2 gap-4">
          {PRICING_TIERS.map((tier) => (
            <div key={tier} className="flex items-center space-x-3 p-4 border border-gray-100 rounded-md">
              <Checkbox
                id={tier}
                checked={formData.pricingTiers.includes(tier)}
                onCheckedChange={() => togglePricingTier(tier)}
              />
              <Label htmlFor={tier} className="text-[13px] font-bold text-gray-600 cursor-pointer">{tier}</Label>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between pt-32">
        <Button variant="outline" onClick={onBack} className="bg-gray-50 text-gray-400 font-bold px-8">Back</Button>
        <Button onClick={onNext} className="bg-[#22C55E] hover:bg-green-600 text-white font-bold px-8">Next</Button>
      </div>
    </div>
  )
}

function ReviewAndConfirm({
  formData,
  onBack,
  onSubmit,
  submitting,
  error,
}: {
  formData: HospitalFormData
  onBack: () => void
  onSubmit: () => void
  submitting: boolean
  error: string
}) {
  const locationStr = [formData.city, formData.region].filter(Boolean).join(", ") || "—"
  return (
    <div className="space-y-8">
      <div className="flex flex-col items-center justify-center py-6 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-green-50 flex items-center justify-center shadow-inner">
          <Check className="w-6 h-6 text-[#22C55E]" />
        </div>
        <div className="space-y-1">
          <h3 className="text-[18px] font-bold text-gray-900">Review & Confirm</h3>
          <p className="text-[12px] text-gray-500 font-medium">Please review the information before creating the hospital</p>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-100 rounded-md">
          <p className="text-[13px] font-bold text-red-600">{error}</p>
        </div>
      )}

      <div className="space-y-6">
        <Card className="border border-gray-100 shadow-none rounded-lg bg-gray-50/30">
          <CardContent className="p-6 space-y-8">
            <div className="grid grid-cols-2 gap-y-8">
              <ReviewItem label="Name" value={formData.hospitalName || "—"} />
              <ReviewItem label="Location" value={locationStr} />
              <ReviewItem label="Phone" value={formData.phone || "—"} />
              <ReviewItem label="Email" value={formData.email || "—"} />
              <ReviewItem label="Capacity" value={formData.capacity ? `${formData.capacity} beds` : "—"} />
              <ReviewItem label="Specialties" value={formData.specialties.length > 0 ? `${formData.specialties.length} selected` : "—"} />
            </div>
          </CardContent>
        </Card>

        <Card className="border border-gray-100 shadow-none rounded-lg bg-gray-50/30">
          <CardContent className="p-6 grid grid-cols-2 gap-y-8">
            <ReviewItem label="Name" value={formData.adminFullName || "—"} />
            <ReviewItem label="Email" value={formData.adminEmail || "—"} />
            <ReviewItem label="Phone" value={formData.adminPhone || "—"} />
          </CardContent>
        </Card>

        <Card className="border border-gray-100 shadow-none rounded-lg bg-gray-50/30">
          <CardContent className="p-6 space-y-6">
            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-tight">Configuration</span>
            <div className="flex flex-wrap gap-x-8 gap-y-4">
              {formData.pricingTiers.length > 0
                ? formData.pricingTiers.map((p) => (
                    <div key={p} className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-full bg-green-500 border border-green-600" />
                      <span className="text-[13px] font-bold text-gray-700">{p}</span>
                    </div>
                  ))
                : <span className="text-[13px] text-gray-500">—</span>}
            </div>
          </CardContent>
        </Card>

        <div className="p-4 bg-blue-50/50 border border-blue-100 rounded-md">
          <p className="text-[11px] text-blue-500 font-bold leading-relaxed">
            Note: Once created, login credentials will be sent to the administrator&apos;s email. The hospital will be instantly active in the system.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between pt-4">
        <Button variant="outline" onClick={onBack} className="bg-gray-50 text-gray-400 font-bold px-8">Back</Button>
        <Button
          onClick={onSubmit}
          disabled={submitting}
          className="bg-[#22C55E] hover:bg-green-600 text-white font-bold px-8 disabled:opacity-50"
        >
          {submitting ? "Creating..." : "Create Hospital"}
        </Button>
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
