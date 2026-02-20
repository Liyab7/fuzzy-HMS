"use client"

import * as React from "react"
import { ChevronLeft, MapPin, User, Phone, Mail, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { api } from "@/lib/api"

interface OrderItem {
  medication?: { name?: string }
  quantity?: number
  unitPrice?: number
}

interface OrderDetailsProps {
  order: {
    id?: string
    _id?: string
    status?: string
    date?: string
    createdAt?: string
    total?: string
    supplier?: string | { name?: string }
    items?: OrderItem[]
  }
  onBack: () => void
  onStatusUpdated?: () => void
}

export function OrderDetails({ order, onBack, onStatusUpdated }: OrderDetailsProps) {
  const [updating, setUpdating] = React.useState(false)

  const orderId = order._id || order.id || "—"
  const status = order.status || "—"
  const dateStr = order.date || (order.createdAt ? new Date(order.createdAt).toISOString().slice(0, 10) : "—")
  const supplierName = typeof order.supplier === "string" ? order.supplier : order.supplier?.name || "—"
  const items: OrderItem[] = order.items || []
  const subtotal = items.reduce((s, i) => s + (i.quantity || 0) * (i.unitPrice || 0), 0)
  const tax = subtotal * 0.04
  const total = order.total || `GHS ${(subtotal + tax).toLocaleString()}`

  const handleReceive = () => {
    const id = order._id || order.id
    if (!id) return
    setUpdating(true)
    api.put(`/pharmacy/orders/${id}/status`, { status: "received" })
      .then(() => onStatusUpdated?.())
      .catch(() => {})
      .finally(() => setUpdating(false))
  }
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-left-4 duration-300">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={onBack} className="rounded-xl hover:bg-muted/50">
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-black text-foreground">{orderId}</h2>
              <Badge className="bg-blue-100 text-blue-600 border-none shadow-none font-black text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-lg">
                {status}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground font-medium">Order Date: {dateStr}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="rounded-xl px-6 h-11 font-bold border-border/60 hover:bg-muted/50">
            Download Invoice
          </Button>
          <Button 
            disabled={status === "received" || updating}
            onClick={handleReceive}
            className="bg-green-600 hover:bg-green-700 text-white rounded-xl px-6 h-11 font-bold shadow-none"
          >
            {updating ? "..." : "Receive Order"}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-8 space-y-6">
          {/* Items Table */}
          <Card className="border border-border/40 shadow-none rounded-2xl bg-white overflow-hidden">
            <div className="p-6 border-b border-border/40 bg-white/50">
              <h3 className="text-sm font-black uppercase tracking-wider text-muted-foreground">Order Items</h3>
            </div>
            <Table>
              <TableHeader className="bg-muted/10">
                <TableRow className="hover:bg-transparent border-border/40">
                  <TableHead className="py-4 px-6 font-black text-[10px] uppercase tracking-wider text-foreground">Item</TableHead>
                  <TableHead className="py-4 px-6 font-black text-[10px] uppercase tracking-wider text-foreground text-center">Quantity</TableHead>
                  <TableHead className="py-4 px-6 font-black text-[10px] uppercase tracking-wider text-foreground text-center">Unit Price</TableHead>
                  <TableHead className="py-4 px-6 font-black text-[10px] uppercase tracking-wider text-foreground text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} className="py-8 text-center text-muted-foreground">No items</TableCell>
                  </TableRow>
                )}
                {items.map((item, i) => {
                  const name = item.medication?.name || "—"
                  const qty = item.quantity ?? 0
                  const price = item.unitPrice ?? 0
                  const rowTotal = qty * price
                  return (
                  <TableRow key={i} className="hover:bg-primary/[0.01] border-border/40">
                    <TableCell className="py-4 px-6">
                      <div>
                        <h4 className="font-bold text-sm text-foreground uppercase tracking-tight">{name}</h4>
                        <p className="text-[9px] font-medium text-muted-foreground mt-0.5">Medication</p>
                      </div>
                    </TableCell>
                    <TableCell className="py-4 px-6 font-bold text-sm text-muted-foreground text-center">{qty}</TableCell>
                    <TableCell className="py-4 px-6 font-bold text-sm text-muted-foreground text-center">GHS {price.toFixed(2)}</TableCell>
                    <TableCell className="py-4 px-6 font-black text-sm text-foreground text-right">GHS {rowTotal.toLocaleString()}</TableCell>
                  </TableRow>
                )})}
              </TableBody>
            </Table>
            <div className="p-6 border-t border-border/40 bg-muted/5 space-y-3">
              <div className="flex justify-between items-center px-2">
                <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Sub Total</span>
                <span className="font-bold text-sm">GHS {subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center px-2">
                <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Tax (VAT 4%)</span>
                <span className="font-bold text-sm">GHS {tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center px-2 pt-3 border-t border-border/40">
                <span className="text-sm font-black uppercase tracking-wider">Total</span>
                <span className="font-black text-lg text-foreground">{total}</span>
              </div>
            </div>
          </Card>

          {/* Order Notes */}
          <Card className="border border-border/40 shadow-none rounded-2xl bg-white">
            <CardContent className="p-6">
              <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-widest border-b border-border/40 pb-2 mb-4">Order Notes</h3>
              <p className="text-sm font-medium text-muted-foreground leading-relaxed">
                Please ensure all medications have a minimum of 18 months expiry time from the date of receipt. 
                Fragile items should be packed with extra care to avoid damage during shipping.
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="col-span-4 space-y-6">
          {/* Supplier Info */}
          <Card className="border border-border/40 shadow-none rounded-2xl bg-white">
            <CardContent className="p-6 space-y-4">
              <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-widest border-b border-border/40 pb-2">Supplier Information</h3>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center text-green-600">
                    <User className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-bold text-sm text-foreground">{supplierName}</p>
                    <p className="text-[9px] font-medium text-muted-foreground uppercase tracking-widest">{supplierName}</p>
                  </div>
                </div>
                <div className="space-y-3 pt-2">
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <Phone className="w-3.5 h-3.5" />
                    <span className="text-[10px] font-bold text-foreground">+233 24 000 0000</span>
                  </div>
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <Mail className="w-3.5 h-3.5" />
                    <span className="text-[10px] font-bold text-foreground">sales@pharmacorp.gh</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Delivery Address */}
          <Card className="border border-border/40 shadow-none rounded-2xl bg-white">
            <CardContent className="p-6 space-y-4">
              <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-widest border-b border-border/40 pb-2">Delivery Address</h3>
              <div className="flex gap-3">
                <MapPin className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-bold text-sm text-foreground">Premier Care Hospital</p>
                  <p className="text-[10px] font-medium text-muted-foreground leading-tight">
                    123 North Street, Pharma District, Accra, Ghana
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <div className="space-y-3">
            <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-widest px-1">Quick Actions</h3>
            <Button variant="outline" className="w-full bg-white border-border/60 hover:bg-muted/50 rounded-xl h-12 justify-between px-6 font-bold text-sm">
              View Supplier Profile
              <ArrowRight className="w-4 h-4 text-muted-foreground" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
