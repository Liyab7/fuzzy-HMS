"use client"

import * as React from "react"
import { ChevronLeft, Phone, Mail, MapPin, Building2, CreditCard } from "lucide-react"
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
import { EditSupplierModal } from "./edit-supplier-modal"

interface OrderRow {
  _id?: string
  supplier?: string | { _id?: string; name?: string }
  createdAt?: string
  status?: string
  items?: { quantity?: number; unitPrice?: number }[]
}

interface SupplierDetailsProps {
  supplier: { _id?: string; name?: string; phone?: string; email?: string; address?: string; contactPerson?: string }
  orders?: OrderRow[]
  onBack: () => void
  onDeleted?: () => void
  onUpdated?: () => void
}

export function SupplierDetails({ supplier, orders = [], onBack, onDeleted, onUpdated }: SupplierDetailsProps) {
  const [deleting, setDeleting] = React.useState(false)
  const [editModalOpen, setEditModalOpen] = React.useState(false)

  const supplierId = supplier?._id
  const recentOrders = React.useMemo(() => {
    if (!supplierId) return []
    return orders
      .filter((o) => {
        const oid = o.supplier && typeof o.supplier === "object" && "_id" in o.supplier ? (o.supplier as { _id: unknown })._id : o.supplier
        return String(oid ?? "") === String(supplierId ?? "")
      })
      .slice(0, 10)
      .map((o) => ({
        id: o._id?.slice(-8) || "—",
        date: o.createdAt ? new Date(o.createdAt).toLocaleDateString() : "—",
        items: o.items?.length ?? 0,
        amount: `GHS ${(o.items?.reduce((s, i) => s + (i.quantity || 0) * (i.unitPrice || 0), 0) ?? 0).toLocaleString()}`,
        status: o.status || "—",
      }))
  }, [orders, supplierId])

  const handleDelete = () => {
    if (!supplierId || !confirm("Delete this supplier?")) return
    setDeleting(true)
    api.delete(`/pharmacy/suppliers/${supplierId}`)
      .then(() => { onDeleted?.(); onBack() })
      .catch(() => {})
      .finally(() => setDeleting(false))
  }
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-left-4 duration-300">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={onBack} className="rounded-xl hover:bg-muted/50">
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-100 flex items-center justify-center text-blue-600">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h2 className="text-2xl font-black text-foreground">{supplier?.name}</h2>
                <Badge className="bg-green-100 text-green-600 border-none shadow-none font-black text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-lg">
                  Active
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground font-medium">Member since 12 Jan 2022</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="rounded-xl px-6 h-11 font-bold border-border/60 hover:bg-muted/50" onClick={() => setEditModalOpen(true)}>
            Edit
          </Button>
          <Button disabled={deleting} onClick={handleDelete} className="bg-red-600 hover:bg-red-700 text-white rounded-xl px-6 h-11 font-bold shadow-none">
            {deleting ? "..." : "Delete"}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <Card className="border border-border/40 shadow-none rounded-2xl bg-white">
          <CardContent className="p-6 space-y-6">
            <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-widest border-b border-border/40 pb-2">Contact Information</h3>
            <div className="grid grid-cols-2 gap-y-6">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Phone className="w-3.5 h-3.5" />
                  <span className="text-[9px] font-black uppercase tracking-wider">Phone</span>
                </div>
                <p className="text-sm font-bold text-foreground">{supplier?.phone || "—"}</p>
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Mail className="w-3.5 h-3.5" />
                  <span className="text-[9px] font-black uppercase tracking-wider">Email</span>
                </div>
                <p className="text-sm font-bold text-foreground">{supplier?.email || "—"}</p>
              </div>
              <div className="col-span-2 space-y-1.5">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="w-3.5 h-3.5" />
                  <span className="text-[9px] font-black uppercase tracking-wider">Address</span>
                </div>
                <p className="text-sm font-bold text-foreground">{supplier?.address || "—"}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border border-border/40 shadow-none rounded-2xl bg-white">
          <CardContent className="p-6 space-y-6">
            <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-widest border-b border-border/40 pb-2">Business Details</h3>
            <div className="grid grid-cols-2 gap-y-6">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <CreditCard className="w-3.5 h-3.5" />
                  <span className="text-[9px] font-black uppercase tracking-wider">Tax ID</span>
                </div>
                <p className="text-sm font-bold text-foreground">—</p>
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <MdOutlinePayment className="w-3.5 h-3.5" />
                  <span className="text-[9px] font-black uppercase tracking-wider">Payment Terms</span>
                </div>
                <p className="text-sm font-bold text-foreground">Net 30 Days</p>
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <UsersIcon className="w-3.5 h-3.5" />
                  <span className="text-[9px] font-black uppercase tracking-wider">Contact Person</span>
                </div>
                <p className="text-sm font-bold text-foreground">{supplier?.contactPerson || "—"}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-lg font-black">Recent Purchase Orders</h3>
          <Button variant="ghost" className="text-green-600 font-bold text-sm uppercase tracking-widest hover:bg-green-50">
            View All
          </Button>
        </div>
        <Card className="border border-border/40 shadow-none rounded-3xl bg-white overflow-hidden">
          <Table>
            <TableHeader className="bg-muted/10">
              <TableRow className="hover:bg-transparent border-border/40">
                <TableHead className="py-5 px-6 font-black text-[10px] uppercase tracking-wider text-foreground">Order ID</TableHead>
                <TableHead className="py-5 px-6 font-black text-[10px] uppercase tracking-wider text-foreground">Date</TableHead>
                <TableHead className="py-5 px-6 font-black text-[10px] uppercase tracking-wider text-foreground">Items</TableHead>
                <TableHead className="py-5 px-6 font-black text-[10px] uppercase tracking-wider text-foreground">Amount</TableHead>
                <TableHead className="py-5 px-6 font-black text-[10px] uppercase tracking-wider text-foreground text-center">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentOrders.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="py-8 text-center text-muted-foreground">No orders</TableCell>
                </TableRow>
              )}
              {recentOrders.map((order: { id: string; date: string; items: number; amount: string; status: string }, i: number) => (
                <TableRow key={i} className="hover:bg-primary/[0.01] border-border/40 transition-colors">
                  <TableCell className="py-4 px-6 font-bold text-sm">{order.id}</TableCell>
                  <TableCell className="py-4 px-6 font-bold text-sm text-muted-foreground">{order.date}</TableCell>
                  <TableCell className="py-4 px-6 font-bold text-sm text-muted-foreground">{order.items} Items</TableCell>
                  <TableCell className="py-4 px-6 font-bold text-sm text-foreground">{order.amount}</TableCell>
                  <TableCell className="py-4 px-6 text-center">
                    <Button variant="ghost" className="text-blue-600 font-bold text-[10px] uppercase tracking-widest hover:bg-blue-50">
                      View Details
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      </div>

      <EditSupplierModal isOpen={editModalOpen} onOpenChange={setEditModalOpen} supplier={supplier} onUpdated={onUpdated} />
    </div>
  )
}

function MdOutlinePayment({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <line x1="2" y1="10" x2="22" y2="10" />
    </svg>
  )
}

function UsersIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  )
}
