"use client"

import * as React from "react"
import { Search, Building2, Package, AlertCircle } from "lucide-react"
import { Topbar } from "@/components/topbar"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { AddMedicationModal } from "@/components/pharmacy/add-medication-modal"
import { NewOrderModal } from "@/components/pharmacy/new-order-modal"
import { AddSupplierModal } from "@/components/pharmacy/add-supplier-modal"
import { SupplierDetails } from "@/components/pharmacy/supplier-details"
import { OrderDetails } from "@/components/pharmacy/order-details"
import { api } from "@/lib/api"

interface MedicationRow {
  _id?: string
  name?: string
  quantityInStock?: number
  reorderLevel?: number
  unitPrice?: number
  expiryDate?: string
  supplier?: { name?: string }
}

interface OrderRow {
  _id?: string
  status?: string
  createdAt?: string
  supplier?: { name?: string }
  items?: { medication?: { name?: string }; quantity?: number; unitPrice?: number }[]
}

interface SupplierRow {
  _id?: string
  name?: string
  phone?: string
  email?: string
}

export default function PharmacyPage() {
  const [viewMode, setViewMode] = React.useState<'list' | 'order-details' | 'supplier-details'>('list')
  const [selectedItem, setSelectedItem] = React.useState<any>(null)
  const [medications, setMedications] = React.useState<MedicationRow[]>([])
  const [orders, setOrders] = React.useState<OrderRow[]>([])
  const [suppliers, setSuppliers] = React.useState<SupplierRow[]>([])
  const [lowStockCount, setLowStockCount] = React.useState(0)
  
  const [isAddMedModalOpen, setIsAddMedModalOpen] = React.useState(false)
  const [isNewOrderModalOpen, setIsNewOrderModalOpen] = React.useState(false)
  const [isAddSupModalOpen, setIsAddSupModalOpen] = React.useState(false)

  React.useEffect(() => {
    api.get<MedicationRow[]>("/pharmacy/medications").then((r) => setMedications(Array.isArray(r.data) ? r.data : [])).catch(() => setMedications([]))
    api.get<OrderRow[]>("/pharmacy/orders").then((r) => setOrders(Array.isArray(r.data) ? r.data : [])).catch(() => setOrders([]))
    api.get<SupplierRow[]>("/pharmacy/suppliers").then((r) => setSuppliers(Array.isArray(r.data) ? r.data : [])).catch(() => setSuppliers([]))
    api.get<MedicationRow[]>("/pharmacy/medications/low-stock").then((r) => setLowStockCount(Array.isArray(r.data) ? r.data.length : 0)).catch(() => setLowStockCount(0))
  }, [])

  const expiringSoonCount = React.useMemo(() => {
    const now = new Date()
    const in30Days = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)
    return medications.filter((m) => {
      const exp = m.expiryDate ? new Date(m.expiryDate) : null
      return exp && exp >= now && exp <= in30Days
    }).length
  }, [medications])

  const pharmacyStats = [
    { label: "Total Medications", value: String(medications.length), color: "text-blue-600" },
    { label: "Low stock items", value: String(lowStockCount), color: "text-orange-600" },
    { label: "Expiring Soon", value: String(expiringSoonCount), color: "text-red-600" },
    { label: "Active Suppliers", value: String(suppliers.length), color: "text-green-600" },
  ]

  const purchaseOrders = orders.map((o) => {
    const total = o.items?.reduce((s, i) => s + (i.quantity || 0) * (i.unitPrice || 0), 0) ?? 0
    return {
      id: o._id,
      supplier: o.supplier?.name || "—",
      status: o.status || "—",
      date: o.createdAt ? new Date(o.createdAt).toISOString().slice(0, 10) : "—",
      total: `GHS ${total.toLocaleString()}`,
      ...o,
    }
  })

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Topbar />

      <div className="p-8 space-y-8">
        {viewMode === 'list' ? (
          <>
            {/* Stats Row */}
            <div className="grid grid-cols-4 gap-6">
              {pharmacyStats.map((stat, i) => (
                <Card key={i} className="border border-border/40 shadow-none rounded-2xl bg-white">
                  <CardContent className="p-6">
                    <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">{stat.label}</p>
                    <h3 className={`text-2xl font-black ${stat.color}`}>{stat.value}</h3>
                  </CardContent>
                </Card>
              ))}
            </div>

        <Tabs defaultValue="inventory" className="w-full">
          <TabsList className="bg-transparent border-b border-border/40 w-full justify-start rounded-none h-auto p-0 mb-8">
            <TabsTrigger 
              value="inventory" 
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-green-600 data-[state=active]:bg-transparent data-[state=active]:text-green-600 font-bold text-sm uppercase tracking-widest px-8 py-4 transition-all"
            >
              Medication Inventory
            </TabsTrigger>
            <TabsTrigger 
              value="orders" 
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-green-600 data-[state=active]:bg-transparent data-[state=active]:text-green-600 font-bold text-sm uppercase tracking-widest px-8 py-4 transition-all"
            >
              Purchase Orders
            </TabsTrigger>
            <TabsTrigger 
              value="suppliers" 
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-green-600 data-[state=active]:bg-transparent data-[state=active]:text-green-600 font-bold text-sm uppercase tracking-widest px-8 py-4 transition-all"
            >
              Supplier
            </TabsTrigger>
          </TabsList>

          <TabsContent value="inventory" className="space-y-6 mt-0">
            <div className="flex items-center gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input 
                  placeholder="Search Medications" 
                  className="pl-11 bg-white border border-border/60 rounded-xl h-12 shadow-none focus-visible:ring-1 focus-visible:ring-primary/20 font-medium"
                />
              </div>
              <Select>
                <SelectTrigger className="w-64 bg-white border border-border/60 rounded-xl h-12 shadow-none font-bold text-muted-foreground text-sm uppercase tracking-wider">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-border/40 shadow-xl">
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="pain">Pain Relief</SelectItem>
                </SelectContent>
              </Select>
              <Button 
                onClick={() => setIsAddMedModalOpen(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl px-6 h-12 shadow-none"
              >
                Add Medication
              </Button>
            </div>

            {/* Alert Banner */}
            <div className="bg-orange-50 border border-orange-100 rounded-2xl p-4 flex items-center gap-3">
              <div className="bg-orange-100 p-2 rounded-lg">
                <AlertCircle className="w-5 h-5 text-orange-600" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-orange-800">Stock Alerts</h4>
                <p className="text-sm text-orange-600 font-medium">Medication critically low in stock</p>
              </div>
            </div>

            <Card className="border border-border/40 shadow-none rounded-2xl bg-white overflow-hidden">
              <Table>
                <TableHeader className="bg-muted/10">
                  <TableRow className="hover:bg-transparent border-border/40">
                    <TableHead className="py-5 px-6 font-black text-[10px] uppercase tracking-wider text-foreground">Title</TableHead>
                    <TableHead className="py-5 px-6 font-black text-[10px] uppercase tracking-wider text-foreground">Stock</TableHead>
                    <TableHead className="py-5 px-6 font-black text-[10px] uppercase tracking-wider text-foreground">Reorder</TableHead>
                    <TableHead className="py-5 px-6 font-black text-[10px] uppercase tracking-wider text-foreground">Price</TableHead>
                    <TableHead className="py-5 px-6 font-black text-[10px] uppercase tracking-wider text-foreground">Expiry</TableHead>
                    <TableHead className="py-5 px-6 font-black text-[10px] uppercase tracking-wider text-foreground text-center">Status</TableHead>
                    <TableHead className="py-5 px-6 font-black text-[10px] uppercase tracking-wider text-foreground text-center">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {medications.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7} className="py-12 text-center text-muted-foreground">No medications found</TableCell>
                    </TableRow>
                  )}
                  {medications.map((med) => {
                    const stock = med.quantityInStock ?? 0
                    const reorder = med.reorderLevel ?? 0
                    const status = stock <= reorder ? "Low Stock" : "In Stock"
                    const expiry = med.expiryDate ? new Date(med.expiryDate).toISOString().slice(0, 10) : "—"
                    return (
                    <TableRow key={med._id} className="hover:bg-primary/[0.01] border-border/40">
                      <TableCell className="py-4 px-6">
                        <div>
                          <h4 className="font-bold text-sm text-foreground leading-none">{med.name || "—"}</h4>
                          <p className="text-[10px] font-medium text-muted-foreground mt-1">{med.supplier?.name || "—"}</p>
                        </div>
                      </TableCell>
                      <TableCell className="py-4 px-6 font-bold text-sm text-muted-foreground">{stock}</TableCell>
                      <TableCell className="py-4 px-6 font-bold text-sm text-muted-foreground">{reorder}</TableCell>
                      <TableCell className="py-4 px-6 font-bold text-sm text-muted-foreground">GHS {(med.unitPrice ?? 0).toFixed(2)}</TableCell>
                      <TableCell className="py-4 px-6 font-bold text-sm text-red-500">{expiry}</TableCell>
                      <TableCell className="py-4 px-6 text-center">
                        <Badge className={`border-none shadow-none font-bold text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-lg ${
                          status === "In Stock" ? "bg-green-100 text-green-600" : "bg-orange-100 text-orange-600"
                        }`}>
                          {status}
                        </Badge>
                      </TableCell>
                      <TableCell className="py-4 px-6 text-center">
                        <Button variant="ghost" className="text-blue-600 font-bold text-[10px] uppercase tracking-wider hover:bg-blue-50">
                          Edit
                        </Button>
                      </TableCell>
                    </TableRow>
                  )})}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>

          <TabsContent value="orders" className="space-y-6 mt-0">
            <div className="flex justify-between items-center bg-white p-6 rounded-2xl border border-border/40">
              <h2 className="text-lg font-black">Orders</h2>
              <Button 
                onClick={() => setIsNewOrderModalOpen(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl px-6 h-11 shadow-none"
              >
                New Order
              </Button>
            </div>

            <div className="space-y-4">
              {purchaseOrders.map((order, i) => (
                <div 
                  key={i} 
                  onClick={() => {
                    setSelectedItem(order)
                    setViewMode('order-details')
                  }}
                  className="bg-white p-6 rounded-2xl border border-border/40 flex items-center justify-between hover:border-primary/20 transition-all cursor-pointer"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
                      <Package className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-black text-sm text-foreground">{order.id}</h4>
                      <p className="text-[10px] font-medium text-muted-foreground mt-1">
                        {order.supplier} • {order.status} • {order.date}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-black text-lg text-foreground">{order.total}</p>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="suppliers" className="space-y-6 mt-0">
            <div className="flex justify-between items-center bg-white p-6 rounded-2xl border border-border/40">
              <h2 className="text-lg font-black">Suppliers</h2>
              <Button 
                onClick={() => setIsAddSupModalOpen(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl px-6 h-11 shadow-none"
              >
                Add Supplier
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-6">
              {suppliers.length === 0 && (
                <div className="col-span-2 p-12 text-center text-muted-foreground">No suppliers found</div>
              )}
              {suppliers.map((supplier) => (
                <Card key={supplier._id} className="border border-border/40 shadow-none rounded-2xl bg-white overflow-hidden group hover:border-primary/20 transition-all">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-6">
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center text-green-600">
                          <Building2 className="w-6 h-6" />
                        </div>
                        <div>
                          <div className="flex items-center gap-3 mb-1">
                            <h4 className="font-black text-sm text-foreground">{supplier.name}</h4>
                            <Badge className="bg-green-100 text-green-600 border-none shadow-none font-bold text-[8px] uppercase tracking-wider px-2 py-0.5 rounded-lg">
                              Active
                            </Badge>
                          </div>
                          <p className="text-[10px] font-medium text-muted-foreground">{supplier.phone}</p>
                          <p className="text-[10px] font-medium text-muted-foreground">{supplier.email}</p>
                        </div>
                      </div>
                    </div>
                    <div className="border-t border-border/40 pt-4">
                      <Button 
                        variant="ghost" 
                        onClick={() => {
                          setSelectedItem(supplier)
                          setViewMode('supplier-details')
                        }}
                        className="w-full text-green-600 font-bold text-[10px] uppercase tracking-widest hover:bg-green-50"
                      >
                        View Details
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
          </>
        ) : viewMode === 'order-details' ? (
          <OrderDetails order={selectedItem} onBack={() => setViewMode('list')} onStatusUpdated={() => api.get<OrderRow[]>("/pharmacy/orders").then((r) => setOrders(Array.isArray(r.data) ? r.data : [])).catch(() => {})} />
        ) : (
          <SupplierDetails supplier={selectedItem} orders={orders} onBack={() => setViewMode('list')} onDeleted={() => api.get<SupplierRow[]>("/pharmacy/suppliers").then((r) => setSuppliers(Array.isArray(r.data) ? r.data : [])).catch(() => {})} onUpdated={() => api.get<SupplierRow[]>("/pharmacy/suppliers").then((r) => { const list = Array.isArray(r.data) ? r.data : []; setSuppliers(list); if (selectedItem?._id) { const u = list.find((s: SupplierRow) => s._id === selectedItem._id); if (u) setSelectedItem(u); } }).catch(() => {})} />
        )}
      </div>

      <AddMedicationModal isOpen={isAddMedModalOpen} onOpenChange={setIsAddMedModalOpen} onCreated={() => api.get<MedicationRow[]>("/pharmacy/medications").then((r) => setMedications(Array.isArray(r.data) ? r.data : [])).catch(() => {})} />
      <NewOrderModal isOpen={isNewOrderModalOpen} onOpenChange={setIsNewOrderModalOpen} onCreated={() => api.get<OrderRow[]>("/pharmacy/orders").then((r) => setOrders(Array.isArray(r.data) ? r.data : [])).catch(() => {})} />
      <AddSupplierModal isOpen={isAddSupModalOpen} onOpenChange={setIsAddSupModalOpen} onCreated={() => api.get<SupplierRow[]>("/pharmacy/suppliers").then((r) => setSuppliers(Array.isArray(r.data) ? r.data : [])).catch(() => {})} />
    </div>
  )
}
