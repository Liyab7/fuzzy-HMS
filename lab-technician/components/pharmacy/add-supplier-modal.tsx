"use client"

import * as React from "react"
import { X } from "lucide-react"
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
import { api } from "@/lib/api"

interface AddSupplierModalProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  onCreated?: () => void
}

export function AddSupplierModal({ isOpen, onOpenChange, onCreated }: AddSupplierModalProps) {
  const [name, setName] = React.useState("")
  const [contactPerson, setContactPerson] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [phone, setPhone] = React.useState("")
  const [address, setAddress] = React.useState("")
  const [submitting, setSubmitting] = React.useState(false)

  const reset = () => { setName(""); setContactPerson(""); setEmail(""); setPhone(""); setAddress("") }

  const handleSubmit = () => {
    if (!name.trim()) return
    setSubmitting(true)
    api.post("/pharmacy/suppliers", { name: name.trim(), contactPerson: contactPerson.trim() || undefined, email: email.trim() || undefined, phone: phone.trim() || undefined, address: address.trim() || undefined })
      .then(() => { reset(); onCreated?.(); onOpenChange(false) })
      .catch(() => {})
      .finally(() => setSubmitting(false))
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className="max-w-2xl p-0 overflow-hidden border-none shadow-2xl rounded-2xl">
        <DialogHeader className="p-6 pb-2 border-b border-border/40">
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-xl font-black">Add New Supplier</DialogTitle>
              <p className="text-sm text-muted-foreground font-medium mt-1">Register a new supplier for the pharmacy</p>
            </div>
            <Button variant="ghost" size="icon" onClick={() => onOpenChange(false)} className="rounded-xl hover:bg-muted/50">
              <X className="w-5 h-5" />
            </Button>
          </div>
        </DialogHeader>

        <ScrollArea className="max-h-[70vh]">
          <div className="p-6 space-y-6">
            {/* Company Info */}
            <div className="space-y-3">
              <h4 className="text-[9px] font-black text-muted-foreground uppercase tracking-widest border-b border-border/40 pb-1.5 px-1">Company Information</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-wider px-1">Company Name *</Label>
                  <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter company name" className="bg-white border-border/60 rounded-xl h-10 text-sm font-bold shadow-none focus-visible:ring-1 focus-visible:ring-primary/20" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-wider px-1">Category *</Label>
                  <Select>
                    <SelectTrigger className="bg-white border-border/60 rounded-xl h-10 text-sm font-bold shadow-none">
                      <SelectValue placeholder="Select Category" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border-border/40 shadow-xl">
                      <SelectItem value="meds">Medications</SelectItem>
                      <SelectItem value="equip">Medical Equipment</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Contact Info */}
            <div className="space-y-3">
              <h4 className="text-[9px] font-black text-muted-foreground uppercase tracking-widest border-b border-border/40 pb-1.5 px-1">Contact Information</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-wider px-1">Contact Person</Label>
                  <Input value={contactPerson} onChange={(e) => setContactPerson(e.target.value)} placeholder="e.g. Kofi Mensah" className="bg-white border-border/60 rounded-xl h-10 text-sm font-bold shadow-none focus-visible:ring-1 focus-visible:ring-primary/20" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-wider px-1">Email Address</Label>
                  <Input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="e.g. sales@company.gh" className="bg-white border-border/60 rounded-xl h-10 text-sm font-bold shadow-none focus-visible:ring-1 focus-visible:ring-primary/20" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-wider px-1">Phone Number</Label>
                  <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="e.g. +233 24 000 0000" className="bg-white border-border/60 rounded-xl h-10 text-sm font-bold shadow-none focus-visible:ring-1 focus-visible:ring-primary/20" />
                </div>
              </div>
            </div>

            {/* Address Info */}
            <div className="space-y-3">
              <h4 className="text-[9px] font-black text-muted-foreground uppercase tracking-widest border-b border-border/40 pb-1.5 px-1">Address Information</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2 space-y-1.5">
                  <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-wider px-1">Street Address</Label>
                  <Input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Enter street name" className="bg-white border-border/60 rounded-xl h-10 text-sm font-bold shadow-none focus-visible:ring-1 focus-visible:ring-primary/20" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-wider px-1">Region *</Label>
                  <Select>
                    <SelectTrigger className="bg-white border-border/60 rounded-xl h-10 text-sm font-bold shadow-none">
                      <SelectValue placeholder="Greater Accra" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border-border/40 shadow-xl">
                      <SelectItem value="accra">Greater Accra</SelectItem>
                      <SelectItem value="ashanti">Ashanti</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-wider px-1">City *</Label>
                  <Input placeholder="e.g. Accra" className="bg-white border-border/60 rounded-xl h-10 text-sm font-bold shadow-none focus-visible:ring-1 focus-visible:ring-primary/20" />
                </div>
              </div>
            </div>

            {/* Business Details */}
            <div className="space-y-3">
              <h4 className="text-[9px] font-black text-muted-foreground uppercase tracking-widest border-b border-border/40 pb-1.5 px-1">Business Details</h4>
              <div className="space-y-1.5">
                <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-wider px-1">Payment Terms *</Label>
                <Select>
                  <SelectTrigger className="bg-white border-border/60 rounded-xl h-10 text-sm font-bold shadow-none">
                    <SelectValue placeholder="Select Payment Terms" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-border/40 shadow-xl">
                    <SelectItem value="net30">Net 30</SelectItem>
                    <SelectItem value="net60">Net 60</SelectItem>
                    <SelectItem value="immediate">Immediate</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-wider px-1">Additional Notes</Label>
              <Textarea 
                placeholder="Enter notes..." 
                className="bg-white border-border/60 rounded-xl min-h-[80px] shadow-none focus-visible:ring-1 focus-visible:ring-primary/20 text-sm font-medium" 
              />
            </div>
          </div>
        </ScrollArea>

        <div className="p-4 border-t border-border/40 bg-muted/5 flex items-center justify-end gap-3 rounded-b-2xl">
          <Button 
            variant="ghost" 
            onClick={() => onOpenChange(false)} 
            className="rounded-xl px-8 h-11 font-bold text-[10px] uppercase tracking-widest hover:bg-muted/50"
          >
            Cancel
          </Button>
          <Button 
            disabled={submitting || !name.trim()}
            className="bg-green-600 hover:bg-green-700 text-white rounded-xl px-12 h-11 font-black text-[10px] uppercase tracking-widest shadow-none transition-all disabled:opacity-50"
            onClick={handleSubmit}
          >
            {submitting ? "..." : "Add Supplier"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
