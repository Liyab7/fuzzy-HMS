"use client"

import * as React from "react"
import { X, Plus, Trash2 } from "lucide-react"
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

interface MedRow { _id?: string; name?: string; unitPrice?: number }
interface SupplierRow { _id?: string; name?: string }

interface NewOrderModalProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  onCreated?: () => void
}

export function NewOrderModal({ isOpen, onOpenChange, onCreated }: NewOrderModalProps) {
  const [supplierId, setSupplierId] = React.useState("")
  const [items, setItems] = React.useState([{ id: 1, medicationId: "", qty: "0", unitPrice: "0" }])
  const [suppliers, setSuppliers] = React.useState<SupplierRow[]>([])
  const [medications, setMedications] = React.useState<MedRow[]>([])
  const [submitting, setSubmitting] = React.useState(false)

  React.useEffect(() => {
    if (isOpen) {
      api.get<SupplierRow[]>("/pharmacy/suppliers").then((r) => setSuppliers(Array.isArray(r.data) ? r.data : [])).catch(() => setSuppliers([]))
      api.get<MedRow[]>("/pharmacy/medications").then((r) => setMedications(Array.isArray(r.data) ? r.data : [])).catch(() => setMedications([]))
    }
  }, [isOpen])

  const addItem = () => setItems([...items, { id: Date.now(), medicationId: "", qty: "0", unitPrice: "0" }])
  const removeItem = (id: number) => { if (items.length > 1) setItems(items.filter((i) => i.id !== id)) }
  const updateItem = (id: number, field: "medicationId" | "qty" | "unitPrice", value: string) => {
    setItems(items.map((i) => (i.id === id ? { ...i, [field]: value } : i)))
  }

  const totalQty = items.reduce((s, i) => s + (parseInt(i.qty, 10) || 0), 0)
  const totalPrice = items.reduce((s, i) => (parseInt(i.qty, 10) || 0) * (parseFloat(i.unitPrice) || 0) + s, 0)

  const handleSubmit = () => {
    if (!supplierId) return
    const orderItems = items
      .filter((i) => i.medicationId && (parseInt(i.qty, 10) || 0) > 0)
      .map((i) => ({ medication: i.medicationId, quantity: parseInt(i.qty, 10) || 0, unitPrice: parseFloat(i.unitPrice) || 0 }))
    if (orderItems.length === 0) return
    setSubmitting(true)
    api.post("/pharmacy/orders", { supplier: supplierId, items: orderItems })
      .then(() => { setSupplierId(""); setItems([{ id: 1, medicationId: "", qty: "0", unitPrice: "0" }]); onCreated?.(); onOpenChange(false) })
      .catch(() => {})
      .finally(() => setSubmitting(false))
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className="max-w-4xl p-0 overflow-hidden border-none shadow-2xl rounded-2xl">
        <DialogHeader className="p-6 pb-2 border-b border-border/40">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-xl font-black">New Purchase Order</DialogTitle>
            <Button variant="ghost" size="icon" onClick={() => onOpenChange(false)} className="rounded-xl hover:bg-muted/50">
              <X className="w-5 h-5" />
            </Button>
          </div>
        </DialogHeader>

        <ScrollArea className="max-h-[70vh]">
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-wider px-1">Supplier *</Label>
                <Select value={supplierId} onValueChange={setSupplierId}>
                  <SelectTrigger className="bg-white border-border/60 rounded-xl h-11 shadow-none font-bold text-sm">
                    <SelectValue placeholder="Select Supplier" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-border/40 shadow-xl">
                    {suppliers.map((s) => (
                      <SelectItem key={s._id} value={s._id!}>{s.name || "—"}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-wider px-1">Priority Level</Label>
                <Select defaultValue="normal">
                  <SelectTrigger className="bg-white border-border/60 rounded-xl h-11 shadow-none font-bold text-sm">
                    <SelectValue placeholder="Normal" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-border/40 shadow-xl">
                    <SelectItem value="urgent">Urgent</SelectItem>
                    <SelectItem value="normal">Normal</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Items List */}
            <div className="space-y-3">
              <div className="flex items-center justify-between px-1">
                <h4 className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">Order Items</h4>
                <Button 
                  onClick={addItem}
                  variant="outline"
                  className="bg-blue-50 text-blue-600 border-none hover:bg-blue-100 font-black text-[9px] uppercase tracking-widest h-7 px-3 rounded-lg shadow-none"
                >
                  <Plus className="w-3 h-3 mr-1" />
                  Add Item
                </Button>
              </div>

              <div className="space-y-2">
                <div className="grid grid-cols-12 gap-2 px-2 text-[8px] font-black text-muted-foreground uppercase tracking-widest">
                  <div className="col-span-12 md:col-span-5">Medication</div>
                  <div className="col-span-4 md:col-span-2 text-center">Qty</div>
                  <div className="col-span-4 md:col-span-2 text-center">Price</div>
                  <div className="col-span-4 md:col-span-2 text-right">Total</div>
                  <div className="col-span-1"></div>
                </div>

                {items.map((item) => {
                  const qty = parseInt(item.qty, 10) || 0
                  const price = parseFloat(item.unitPrice) || 0
                  const rowTotal = qty * price
                  return (
                  <div key={item.id} className="grid grid-cols-12 gap-2 items-center">
                    <div className="col-span-12 md:col-span-5">
                      <Select value={item.medicationId} onValueChange={(v) => updateItem(item.id, "medicationId", v)}>
                        <SelectTrigger className="bg-white border-border/60 rounded-xl h-10 text-sm font-bold">
                          <SelectValue placeholder="Select medication" />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl">
                          {medications.map((m) => (
                            <SelectItem key={m._id} value={m._id!}>{m.name || "—"} {(m.unitPrice ?? 0) > 0 ? `(GHS ${m.unitPrice})` : ""}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="col-span-4 md:col-span-2">
                      <Input value={item.qty} onChange={(e) => updateItem(item.id, "qty", e.target.value)} placeholder="0" type="number" className="bg-white border-border/60 rounded-xl h-10 text-sm font-bold text-center" />
                    </div>
                    <div className="col-span-4 md:col-span-2">
                      <Input value={item.unitPrice} onChange={(e) => updateItem(item.id, "unitPrice", e.target.value)} placeholder="0.00" type="number" step="0.01" className="bg-white border-border/60 rounded-xl h-10 text-sm font-bold text-center" />
                    </div>
                    <div className="col-span-4 md:col-span-2">
                      <Input value={rowTotal.toFixed(2)} readOnly className="bg-muted/30 border-border/40 rounded-xl h-10 text-sm font-bold text-right cursor-default" />
                    </div>
                    <div className="col-span-1 flex justify-center">
                      <Button 
                        variant="ghost" 
                        onClick={() => removeItem(item.id)}
                        className="text-red-500 hover:text-red-600 hover:bg-red-50 rounded-lg w-8 h-8 p-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                )})}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-wider px-1">Additional Notes</Label>
              <Textarea 
                placeholder="Enter instructions..." 
                className="bg-white border-border/60 rounded-xl min-h-[80px] shadow-none focus-visible:ring-1 focus-visible:ring-primary/20 text-sm font-medium" 
              />
            </div>

            {/* Summary */}
            <div className="bg-muted/20 rounded-2xl p-4 space-y-2 border border-border/40">
              <div className="flex justify-between items-center text-[10px] font-black text-muted-foreground uppercase tracking-wider">
                <span>Total Items</span>
                <span className="text-foreground">{items.length}</span>
              </div>
              <div className="flex justify-between items-center text-[10px] font-black text-muted-foreground uppercase tracking-wider">
                <span>Total Quantity</span>
                <span className="text-foreground">{totalQty}</span>
              </div>
              <div className="flex justify-between items-center pt-2 mt-1 border-t border-border/40">
                <span className="text-sm font-black uppercase tracking-wider">Total Price</span>
                <span className="font-black text-base text-foreground">GHS {totalPrice.toFixed(2)}</span>
              </div>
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
            disabled={submitting || !supplierId || items.every((i) => !i.medicationId || (parseInt(i.qty, 10) || 0) <= 0)}
            className="bg-green-600 hover:bg-green-700 text-white rounded-xl px-12 h-11 font-black text-[10px] uppercase tracking-widest shadow-none transition-all disabled:opacity-50"
            onClick={handleSubmit}
          >
            {submitting ? "..." : "Submit Order"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
