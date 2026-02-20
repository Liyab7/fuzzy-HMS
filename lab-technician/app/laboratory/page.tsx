"use client"

import * as React from "react"
import { Search, Edit2, Trash2, Clock, Tag } from "lucide-react"
import { Topbar } from "@/components/topbar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { AddTestModal } from "@/components/laboratory/add-test-modal"
import { EditTestModal } from "@/components/laboratory/edit-test-modal"
import { api } from "@/lib/api"

interface LabTestRow {
  _id?: string
  name?: string
  code?: string
  category?: string
  turnaroundTime?: string
  price?: number
  isActive?: boolean
}

export default function LaboratoryPage() {
  const [isAddModalOpen, setIsAddModalOpen] = React.useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = React.useState(false)
  const [selectedTest, setSelectedTest] = React.useState<any>(null)
  const [labTests, setLabTests] = React.useState<LabTestRow[]>([])

  React.useEffect(() => {
    api.get<LabTestRow[]>("/lab/tests").then((r) => setLabTests(Array.isArray(r.data) ? r.data : [])).catch(() => setLabTests([]))
  }, [])

  const categories = [...new Set(labTests.map((t) => t.category).filter(Boolean))]
  const avgPrice = labTests.length ? labTests.reduce((s, t) => s + (t.price ?? 0), 0) / labTests.length : 0
  const labStats = [
    { label: "Total Tests", value: String(labTests.length), color: "text-blue-600" },
    { label: "Categories", value: String(categories.length), color: "text-green-600" },
    { label: "Avg. Price", value: `GHS ${avgPrice.toFixed(0)}`, color: "text-purple-600" },
    { label: "Available", value: String(labTests.filter((t) => t.isActive !== false).length), color: "text-orange-600" },
  ]

  const handleEdit = (test: any) => {
    setSelectedTest(test)
    setIsEditModalOpen(true)
  }

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Topbar />

      <div className="p-8 space-y-8">
        {/* Stats Row */}
        <div className="grid grid-cols-4 gap-6">
          {labStats.map((stat, i) => (
            <Card key={i} className="border border-border/40 shadow-none rounded-2xl bg-white">
              <CardContent className="p-6">
                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">{stat.label}</p>
                <h3 className={`text-2xl font-black ${stat.color}`}>{stat.value}</h3>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Filters and Actions */}
        <div className="flex items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-border/40">
          <div className="flex items-center gap-4 flex-1 max-w-2xl">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                placeholder="Search Test..." 
                className="pl-11 bg-muted/30 border-none rounded-xl h-12 shadow-none focus-visible:ring-1 focus-visible:ring-primary/20 font-medium"
              />
            </div>
            <Select>
              <SelectTrigger className="w-64 bg-white border border-border/60 rounded-xl h-12 shadow-none font-bold text-muted-foreground text-sm uppercase tracking-wider">
                <SelectValue placeholder="All Category" />
              </SelectTrigger>
              <SelectContent className="rounded-xl border-border/40 shadow-xl">
                <SelectItem value="all">All Category</SelectItem>
                <SelectItem value="hematology">Hematology</SelectItem>
                <SelectItem value="biochemistry">Biochemistry</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" className="rounded-xl px-6 h-12 font-bold border-border/60 hover:bg-muted/50">
              Export
            </Button>
            <Button 
              onClick={() => setIsAddModalOpen(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl px-6 h-12 shadow-none"
            >
              Add New Test
            </Button>
          </div>
        </div>

        {/* Tests Grid */}
        <div className="grid grid-cols-3 gap-6">
          {labTests.length === 0 && (
            <div className="col-span-3 p-12 text-center text-muted-foreground">No lab tests found</div>
          )}
          {labTests.map((test) => (
            <Card key={test._id} className="border border-border/40 shadow-none rounded-2xl bg-white overflow-hidden hover:border-primary/20 transition-all group">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{test.code || test._id}</span>
                    <Badge className="bg-green-100 text-green-600 border-none shadow-none font-black text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-lg">
                      {test.isActive !== false ? "Available" : "Inactive"}
                    </Badge>
                  </div>
                </div>

                <h4 className="font-black text-sm text-foreground mb-4 line-clamp-1">{test.name || "—"}</h4>

                <div className="space-y-3 mb-6">
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <div className="w-7 h-7 rounded-lg bg-muted/30 flex items-center justify-center">
                      <Tag className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <p className="text-[9px] font-black uppercase tracking-wider leading-none mb-0.5 text-muted-foreground/60">Category</p>
                      <p className="text-sm font-bold text-foreground">{test.category || "—"}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <div className="w-7 h-7 rounded-lg bg-muted/30 flex items-center justify-center">
                      <Clock className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <p className="text-[9px] font-black uppercase tracking-wider leading-none mb-0.5 text-muted-foreground/60">Duration</p>
                      <p className="text-sm font-bold text-foreground">{test.turnaroundTime || "—"}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <div className="w-7 h-7 rounded-lg bg-muted/30 flex items-center justify-center">
                      <Tag className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <p className="text-[9px] font-black uppercase tracking-wider leading-none mb-0.5 text-muted-foreground/60">Price</p>
                      <p className="text-sm font-bold text-blue-600">GHS {(test.price ?? 0).toFixed(2)}</p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-4 border-t border-border/40">
                  <Button 
                    variant="ghost" 
                    onClick={() => handleEdit({ ...test, id: test._id, duration: test.turnaroundTime, status: test.isActive !== false ? "Available" : "Inactive" })}
                    className="flex-1 bg-muted/10 hover:bg-muted/30 text-muted-foreground hover:text-foreground font-black text-[10px] uppercase tracking-widest h-10 rounded-xl"
                  >
                    Edit
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="w-10 h-10 rounded-xl text-red-500 hover:text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <AddTestModal isOpen={isAddModalOpen} onOpenChange={setIsAddModalOpen} />
      {selectedTest && (
        <EditTestModal 
          isOpen={isEditModalOpen} 
          onOpenChange={setIsEditModalOpen} 
          test={selectedTest} 
        />
      )}
    </div>
  )
}
