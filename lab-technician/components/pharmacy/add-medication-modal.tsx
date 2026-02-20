"use client"

import * as React from "react"
import { X, Info } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ScrollArea } from "@/components/ui/scroll-area"
import { api } from "@/lib/api"

interface SupplierRow { _id?: string; name?: string }

interface AddMedicationModalProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  onCreated?: () => void
}

export function AddMedicationModal({ isOpen, onOpenChange, onCreated }: AddMedicationModalProps) {
  const [name, setName] = React.useState("")
  const [quantityInStock, setQuantityInStock] = React.useState("")
  const [reorderLevel, setReorderLevel] = React.useState("")
  const [unitPrice, setUnitPrice] = React.useState("")
  const [supplierId, setSupplierId] = React.useState("")
  const [form, setForm] = React.useState("")
  const [brand, setBrand] = React.useState("")
  const [suppliers, setSuppliers] = React.useState<SupplierRow[]>([])
  const [submitting, setSubmitting] = React.useState(false)

  React.useEffect(() => {
    if (isOpen) api.get<SupplierRow[]>("/pharmacy/suppliers").then((r) => setSuppliers(Array.isArray(r.data) ? r.data : [])).catch(() => setSuppliers([]))
  }, [isOpen])

  const reset = () => { setName(""); setQuantityInStock(""); setReorderLevel(""); setUnitPrice(""); setSupplierId(""); setForm(""); setBrand("") }

  const handleSubmit = () => {
    if (!name.trim()) return
    setSubmitting(true)
    const body: Record<string, unknown> = {
      name: name.trim(),
      quantityInStock: parseInt(quantityInStock, 10) || 0,
      reorderLevel: parseInt(reorderLevel, 10) || 10,
      unitPrice: parseFloat(unitPrice) || 0,
    }
    if (form) body.form = form
    if (brand) body.brand = brand
    if (supplierId) body.supplier = supplierId
    api.post("/pharmacy/medications", body)
      .then(() => { reset(); onCreated?.(); onOpenChange(false) })
      .catch(() => {})
      .finally(() => setSubmitting(false))
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className="max-w-2xl p-0 overflow-hidden border-none shadow-2xl rounded-2xl">
        <DialogHeader className="p-6 pb-2 border-b border-border/40">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-xl font-black">Add New Medication</DialogTitle>
            <Button variant="ghost" size="icon" onClick={() => onOpenChange(false)} className="rounded-xl hover:bg-muted/50">
              <X className="w-5 h-5" />
            </Button>
          </div>
        </DialogHeader>

        <ScrollArea className="max-h-[70vh]">
          <div className="p-6 space-y-4">
            <div className="space-y-1.5">
              <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-wider px-1">Medication Name *</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Amoxicillin 500mg" className="bg-white border-border/60 rounded-xl h-11 shadow-none focus-visible:ring-1 focus-visible:ring-primary/20 font-medium text-sm" />
            </div>

            <div className="space-y-1.5">
              <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-wider px-1">Form</Label>
              <Select value={form} onValueChange={setForm}>
                <SelectTrigger className="bg-white border-border/60 rounded-xl h-11 shadow-none font-medium text-sm">
                  <SelectValue placeholder="Select Form" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-border/40 shadow-xl">
                  <SelectItem value="tablet">Tablet</SelectItem>
                  <SelectItem value="syrup">Syrup</SelectItem>
                  <SelectItem value="injection">Injection</SelectItem>
                  <SelectItem value="capsule">Capsule</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-wider px-1">Initial Quantity *</Label>
                <Input value={quantityInStock} onChange={(e) => setQuantityInStock(e.target.value)} placeholder="e.g. 500" type="number" className="bg-white border-border/60 rounded-xl h-11 shadow-none focus-visible:ring-1 focus-visible:ring-primary/20 font-medium text-sm" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-wider px-1">Reorder Level</Label>
                <Input value={reorderLevel} onChange={(e) => setReorderLevel(e.target.value)} placeholder="e.g. 100" type="number" className="bg-white border-border/60 rounded-xl h-11 shadow-none focus-visible:ring-1 focus-visible:ring-primary/20 font-medium text-sm" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-wider px-1">Manufacturer / Brand</Label>
                <Input value={brand} onChange={(e) => setBrand(e.target.value)} placeholder="e.g. Pfizer" className="bg-white border-border/60 rounded-xl h-11 shadow-none focus-visible:ring-1 focus-visible:ring-primary/20 font-medium text-sm" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-wider px-1">Supplier</Label>
                <Select value={supplierId} onValueChange={setSupplierId}>
                  <SelectTrigger className="bg-white border-border/60 rounded-xl h-11 shadow-none font-medium text-sm">
                    <SelectValue placeholder="Select Supplier" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-border/40 shadow-xl">
                    {suppliers.map((s) => (
                      <SelectItem key={s._id} value={s._id!}>{s.name || "—"}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-wider px-1">Unit Price (GHS) *</Label>
              <Input value={unitPrice} onChange={(e) => setUnitPrice(e.target.value)} placeholder="e.g. 12" type="number" className="bg-white border-border/60 rounded-xl h-11 shadow-none focus-visible:ring-1 focus-visible:ring-primary/20 font-medium text-sm" />
            </div>

            {/* Important Notes */}
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 flex items-start gap-3">
              <div className="bg-blue-100 p-1 rounded-lg mt-0.5">
                <Info className="w-3.5 h-3.5 text-blue-600" />
              </div>
              <div className="space-y-1">
                <h4 className="font-bold text-[11px] text-blue-900 leading-none">Important Notes</h4>
                <ul className="text-[9px] text-blue-600 font-medium list-disc list-inside space-y-0.5 mt-1.5">
                  <li>Ensure batch ID is correct for tracking</li>
                  <li>Set appropriate reorder level</li>
                  <li>Verify expiry date before adding</li>
                </ul>
              </div>
            </div>
          </div>
        </ScrollArea>

        <div className="p-4 border-t border-border/40 bg-muted/5 flex items-center justify-end gap-3 rounded-b-2xl">
          <Button 
            disabled={submitting || !name.trim()}
            className="flex-1 bg-green-600 hover:bg-green-700 text-white rounded-xl h-11 font-black text-[10px] uppercase tracking-widest shadow-none transition-all disabled:opacity-50"
            onClick={handleSubmit}
          >
            {submitting ? "..." : "Add Medication"}
          </Button>
          <Button 
            variant="ghost" 
            onClick={() => onOpenChange(false)} 
            className="rounded-xl px-8 h-11 font-bold text-[10px] uppercase tracking-widest hover:bg-muted/50"
          >
            Cancel
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
