"use client"

import React, { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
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
import { AlertCircle, Plus, X } from "lucide-react"
import { api } from "@/lib/api"

interface InvRow {
  _id?: string
  name?: string
  quantity?: number
  reorderLevel?: number
  unit?: string
}

function statusFor(item: InvRow) {
  const q = item.quantity ?? 0
  const min = item.reorderLevel ?? 10
  if (q <= 0) return { status: "critical", statusColor: "bg-red-50 text-red-500 border-red-100" }
  if (q <= min) return { status: "low", statusColor: "bg-orange-50 text-orange-500 border-orange-100" }
  return { status: "adequate", statusColor: "bg-green-50 text-green-500 border-green-100" }
}

export function InventoryManagement() {
  const [isSupplyModalOpen, setIsSupplyModalOpen] = useState(false)
  const [isRestockModalOpen, setIsRestockModalOpen] = useState(false)
  const [selectedItem, setSelectedItem] = useState<InvRow | null>(null)
  const [inventoryItems, setInventoryItems] = useState<InvRow[]>([])
  const [supplyName, setSupplyName] = useState("")
  const [supplySubmitting, setSupplySubmitting] = useState(false)
  const [restockQty, setRestockQty] = useState("")
  const [restockSubmitting, setRestockSubmitting] = useState(false)

  const fetchInventory = () => {
    api.get<InvRow[]>("/lab/inventory").then((r) => setInventoryItems(Array.isArray(r.data) ? r.data : [])).catch(() => setInventoryItems([]))
  }

  useEffect(() => { fetchInventory() }, [])

  const handleSupplySubmit = async () => {
    if (!supplyName.trim()) return
    setSupplySubmitting(true)
    try {
      await api.post("/lab/inventory", { name: supplyName.trim() })
      setSupplyName("")
      setIsSupplyModalOpen(false)
      fetchInventory()
    } catch {} finally { setSupplySubmitting(false) }
  }

  const handleRestockSubmit = async () => {
    if (!selectedItem?._id || !restockQty || isNaN(Number(restockQty))) return
    const add = Number(restockQty)
    if (add <= 0) return
    setRestockSubmitting(true)
    try {
      await api.put(`/lab/inventory/${selectedItem._id}`, { quantity: (selectedItem.quantity ?? 0) + add })
      setRestockQty("")
      setIsRestockModalOpen(false)
      setSelectedItem(null)
      fetchInventory()
    } catch {} finally { setRestockSubmitting(false) }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-foreground">Inventory Management</h2>
        <Button 
          onClick={() => setIsSupplyModalOpen(true)}
          className="bg-[#2563eb] hover:bg-blue-700 text-white font-bold rounded-lg px-6 h-11"
        >
          Request Supplies
        </Button>
      </div>

      <Card className="border border-border/40 shadow-none bg-white rounded-xl overflow-hidden">
        <div className="p-6 border-b border-gray-50 bg-gray-50/30">
          <h3 className="text-sm font-bold text-gray-900">Reagent & Supply Stock Levels</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-gray-50">
                <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase">Item</th>
                <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase">Quantity</th>
                <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase">Unit</th>
                <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase">Min Level</th>
                <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase">Status</th>
                <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {inventoryItems.length === 0 && (
                <tr><td colSpan={6} className="py-12 text-center text-gray-500">No inventory items</td></tr>
              )}
              {inventoryItems.map((item) => {
                const s = statusFor(item)
                return (
                <tr key={item._id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-6 text-sm font-bold text-gray-700">{item.name || "—"}</td>
                  <td className="px-6 py-6 text-sm font-bold text-gray-700">{item.quantity ?? "—"}</td>
                  <td className="px-6 py-6 text-sm font-bold text-gray-700">{item.unit || "unit"}</td>
                  <td className="px-6 py-6 text-sm font-bold text-gray-700">{item.reorderLevel ?? "—"}</td>
                  <td className="px-6 py-6">
                    <Badge className={`${s.statusColor} font-bold border px-3 rounded-lg text-[10px] uppercase shadow-none`}>
                      {s.status}
                    </Badge>
                  </td>
                  <td className="px-6 py-6">
                    {(s.status === "critical" || s.status === "low") && (
                      <button 
                        onClick={() => {
                          setSelectedItem(item);
                          setIsRestockModalOpen(true);
                        }}
                        className="text-[10px] font-bold text-blue-600 hover:text-blue-700 underline uppercase"
                      >
                        Request Restock
                      </button>
                    )}
                  </td>
                </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Low Stock Alert */}
      <div className="bg-red-50 border border-red-100 p-6 rounded-xl flex flex-col gap-1">
        <h4 className="text-sm font-bold text-red-600">Low Stock Alert</h4>
        <p className="text-xs text-red-500 font-medium">2 items below minimum level. Immediate restocking required for critical items.</p>
      </div>

      {/* Supply Request Modal */}
      <Dialog open={isSupplyModalOpen} onOpenChange={setIsSupplyModalOpen}>
        <DialogContent showCloseButton={false} className="max-w-md p-0 border-none rounded-xl overflow-hidden">
          <div className="p-8 bg-white relative">
            <button onClick={() => setIsSupplyModalOpen(false)} className="absolute right-6 top-6 text-gray-400 hover:text-gray-600">
              <X className="w-5 h-5" />
            </button>
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900">Supply Request</h2>
            </div>

            <div className="space-y-6">
              <div className="space-y-2">
                <Label className="text-xs font-bold text-gray-700">Item Name *</Label>
                <Input 
                  value={supplyName}
                  onChange={(e) => setSupplyName(e.target.value)}
                  className="h-11 rounded-lg bg-gray-50/50 border-gray-100" 
                  placeholder="Enter item name" 
                />
              </div>

              <div className="flex gap-4 pt-4">
                <Button 
                  disabled={!supplyName.trim() || supplySubmitting}
                  onClick={handleSupplySubmit}
                  className="bg-[#22c55e] hover:bg-green-600 text-white font-bold rounded-lg px-8 h-10 shadow-none disabled:opacity-50"
                >
                  {supplySubmitting ? "Submitting…" : "Submit Request"}
                </Button>
                <Button 
                  onClick={() => setIsSupplyModalOpen(false)}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-500 font-bold rounded-lg px-8 h-10 shadow-none border-none"
                >
                  Cancel
                </Button>
              </div>
              <p className="text-[10px] text-gray-400 font-medium text-center">Request will be sent to Admin for approval</p>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Restock Request Modal */}
      <Dialog open={isRestockModalOpen} onOpenChange={setIsRestockModalOpen}>
        <DialogContent showCloseButton={false} className="max-w-md p-0 border-none rounded-xl overflow-hidden">
          <div className="p-8 bg-white relative">
            <button onClick={() => setIsRestockModalOpen(false)} className="absolute right-6 top-6 text-gray-400 hover:text-gray-600">
              <X className="w-5 h-5" />
            </button>
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900">Restock Request</h2>
            </div>

            <div className="space-y-6">
              {/* Item Details Box */}
              <div className="bg-blue-50/40 p-6 rounded-xl border border-blue-100/50 space-y-2">
                <h4 className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-3">Item Details</h4>
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-[11px] font-medium text-blue-400">
                    <span>Item:</span>
                    <span className="text-blue-700 font-bold">{selectedItem?.name || "—"}</span>
                  </div>
                  <div className="flex justify-between items-center text-[11px] font-medium text-blue-400">
                    <span>Current Stock:</span>
                    <span className="text-blue-700 font-bold">{selectedItem?.quantity ?? 0} {selectedItem?.unit || "unit"}</span>
                  </div>
                  <div className="flex justify-between items-center text-[11px] font-medium text-blue-400">
                    <span>Minimum Level:</span>
                    <span className="text-blue-700 font-bold">{selectedItem?.reorderLevel ?? "—"}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-bold text-gray-700">Quantity to Add *</Label>
                <div className="relative">
                  <Input 
                    type="number"
                    min={1}
                    value={restockQty}
                    onChange={(e) => setRestockQty(e.target.value)}
                    className="h-11 rounded-lg bg-gray-50/50 border-gray-100 pr-16" 
                    placeholder="Enter quantity" 
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-bold text-gray-400 uppercase">{selectedItem?.unit || "unit"}</span>
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <Button 
                  disabled={!restockQty || isNaN(Number(restockQty)) || Number(restockQty) <= 0 || restockSubmitting}
                  onClick={handleRestockSubmit}
                  className="bg-[#22c55e] hover:bg-green-600 text-white font-bold rounded-lg px-8 h-10 shadow-none disabled:opacity-50"
                >
                  {restockSubmitting ? "Submitting…" : "Submit Request"}
                </Button>
                <Button 
                  onClick={() => setIsRestockModalOpen(false)}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-500 font-bold rounded-lg px-8 h-10 shadow-none border-none"
                >
                  Cancel
                </Button>
              </div>
              <p className="text-[10px] text-gray-400 font-medium text-center">Request will be sent to Admin for approval</p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
