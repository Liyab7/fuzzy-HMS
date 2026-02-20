"use client"

import * as React from "react"
import { X } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { api } from "@/lib/api"

interface EditSupplierModalProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  supplier?: { _id?: string; name?: string; contactPerson?: string; email?: string; phone?: string; address?: string } | null
  onUpdated?: () => void
}

export function EditSupplierModal({ isOpen, onOpenChange, supplier, onUpdated }: EditSupplierModalProps) {
  const [name, setName] = React.useState("")
  const [contactPerson, setContactPerson] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [phone, setPhone] = React.useState("")
  const [address, setAddress] = React.useState("")
  const [submitting, setSubmitting] = React.useState(false)

  React.useEffect(() => {
    if (supplier && isOpen) {
      setName(supplier.name || "")
      setContactPerson(supplier.contactPerson || "")
      setEmail(supplier.email || "")
      setPhone(supplier.phone || "")
      setAddress(supplier.address || "")
    }
  }, [supplier, isOpen])

  const handleSubmit = () => {
    const id = supplier?._id
    if (!id || !name.trim()) return
    setSubmitting(true)
    api.put(`/pharmacy/suppliers/${id}`, {
      name: name.trim(),
      contactPerson: contactPerson.trim() || undefined,
      email: email.trim() || undefined,
      phone: phone.trim() || undefined,
      address: address.trim() || undefined,
    })
      .then(() => {
        onUpdated?.()
        onOpenChange(false)
      })
      .catch(() => {})
      .finally(() => setSubmitting(false))
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className="max-w-2xl p-0 overflow-hidden border-none shadow-2xl rounded-2xl">
        <DialogHeader className="p-6 pb-2 border-b border-border/40">
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-xl font-black">Edit Supplier</DialogTitle>
              <p className="text-sm text-muted-foreground font-medium mt-1">Update supplier information</p>
            </div>
            <Button variant="ghost" size="icon" onClick={() => onOpenChange(false)} className="rounded-xl hover:bg-muted/50">
              <X className="w-5 h-5" />
            </Button>
          </div>
        </DialogHeader>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-wider px-1">Company Name *</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter company name" className="bg-white border-border/60 rounded-xl h-10 text-sm font-bold shadow-none focus-visible:ring-1 focus-visible:ring-primary/20" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-wider px-1">Contact Person</Label>
              <Input value={contactPerson} onChange={(e) => setContactPerson(e.target.value)} placeholder="e.g. Kofi Mensah" className="bg-white border-border/60 rounded-xl h-10 text-sm font-bold shadow-none focus-visible:ring-1 focus-visible:ring-primary/20" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-wider px-1">Email</Label>
              <Input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="e.g. sales@company.gh" className="bg-white border-border/60 rounded-xl h-10 text-sm font-bold shadow-none focus-visible:ring-1 focus-visible:ring-primary/20" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-wider px-1">Phone</Label>
              <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="e.g. +233 24 000 0000" className="bg-white border-border/60 rounded-xl h-10 text-sm font-bold shadow-none focus-visible:ring-1 focus-visible:ring-primary/20" />
            </div>
            <div className="col-span-2 space-y-1.5">
              <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-wider px-1">Address</Label>
              <Input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Enter street address" className="bg-white border-border/60 rounded-xl h-10 text-sm font-bold shadow-none focus-visible:ring-1 focus-visible:ring-primary/20" />
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-border/40 bg-muted/5 flex items-center justify-end gap-3 rounded-b-2xl">
          <Button variant="ghost" onClick={() => onOpenChange(false)} className="rounded-xl px-8 h-11 font-bold text-[10px] uppercase tracking-widest hover:bg-muted/50">
            Cancel
          </Button>
          <Button disabled={submitting || !name.trim()} className="bg-green-600 hover:bg-green-700 text-white rounded-xl px-12 h-11 font-black text-[10px] uppercase tracking-widest shadow-none transition-all disabled:opacity-50" onClick={handleSubmit}>
            {submitting ? "Saving…" : "Save Changes"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
