"use client"

import * as React from "react"
import { Building2, Users, Edit2, UserPlus, Trash2 } from "lucide-react"
import { Topbar } from "@/components/topbar"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CreateDepartmentModal } from "@/components/department/create-department-modal"
import { EditDepartmentModal } from "@/components/department/edit-department-modal"
import { AssignStaffModal } from "@/components/department/assign-staff-modal"
import { api } from "@/lib/api"

interface DeptRow {
  _id?: string
  name?: string
  description?: string
  isActive?: boolean
  head?: { firstName?: string; lastName?: string }
}

export default function DepartmentPage() {
  const [isCreateModalOpen, setIsCreateModalOpen] = React.useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = React.useState(false)
  const [isAssignModalOpen, setIsAssignModalOpen] = React.useState(false)
  const [selectedDept, setSelectedDept] = React.useState<any>(null)
  const [departments, setDepartments] = React.useState<DeptRow[]>([])

  React.useEffect(() => {
    api.get<DeptRow[]>("/departments")
      .then((r) => setDepartments(Array.isArray(r.data) ? r.data : []))
      .catch(() => setDepartments([]))
  }, [])

  const activeCount = departments.filter((d) => d.isActive !== false).length
  const deptStats = [
    { label: "Total Departments", value: String(departments.length) },
    { label: "Active Departments", value: String(activeCount) },
    { label: "Total Departments", value: String(departments.length) },
    { label: "Active Departments", value: String(activeCount) },
  ]

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Topbar />

      <div className="p-8 space-y-8">
        {/* Stats Row */}
        <div className="grid grid-cols-4 gap-6">
          {deptStats.map((stat, i) => (
            <Card key={i} className="border border-border/40 shadow-none rounded-2xl bg-white">
              <CardContent className="p-6">
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">{stat.label}</p>
                <h3 className="text-2xl font-black text-foreground">{stat.value}</h3>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Create Button */}
        <div className="flex justify-end">
          <Button 
            onClick={() => setIsCreateModalOpen(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl px-6 h-11 shadow-none transition-all"
          >
            Create Department
          </Button>
        </div>

        {/* Departments List Section */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-black">All Departments</h2>
            <Button 
              onClick={() => setIsAssignModalOpen(true)}
              className="bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl px-6 h-11 shadow-none transition-all"
            >
              Assign Staff
            </Button>
          </div>

          <div className="space-y-4">
            {departments.length === 0 && (
              <Card className="border border-border/40 shadow-none rounded-2xl bg-white">
                <CardContent className="p-12 text-center text-muted-foreground">No departments found</CardContent>
              </Card>
            )}
            {departments.map((dept) => {
              const headName = dept.head ? `Dr. ${[dept.head.firstName, dept.head.lastName].filter(Boolean).join(" ")}` : "—"
              return (
              <Card key={dept._id} className="border border-border/40 shadow-none rounded-2xl bg-white overflow-hidden group hover:border-primary/20 transition-all">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
                        <Building2 className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-3">
                          <h4 className="font-bold text-base text-foreground">{dept.name}</h4>
                          <Badge className="bg-green-100 text-green-600 border-none shadow-none font-bold text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-lg">
                            {dept.isActive !== false ? "Active" : "Inactive"}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground font-medium">{dept.description}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-[9px] font-black text-muted-foreground uppercase tracking-wider mb-0.5">Department Head:</p>
                      <p className="text-sm font-bold text-foreground">{headName}</p>
                      <div className="flex items-center justify-end gap-2 mt-1">
                        <Users className="w-3.5 h-3.5 text-muted-foreground" />
                        <span className="text-sm font-bold text-foreground">—</span>
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-border/40 mb-4" />

                  <div className="grid grid-cols-11 gap-3">
                    <Button 
                      variant="outline" 
                      className="col-span-5 bg-blue-50/50 hover:bg-blue-100 border-none text-blue-600 font-bold rounded-xl h-10 text-sm"
                      onClick={() => {
                        setSelectedDept({ ...dept, id: dept._id, head: headName, status: dept.isActive !== false ? "Active" : "Inactive" })
                        setIsEditModalOpen(true)
                      }}
                    >
                      <Edit2 className="w-3.5 h-3.5 mr-2" />
                      Edit
                    </Button>
                    <Button 
                      variant="outline" 
                      className="col-span-5 bg-green-50/50 hover:bg-green-100 border-none text-green-600 font-bold rounded-xl h-10 text-sm"
                      onClick={() => {
                        setSelectedDept({ ...dept, id: dept._id, head: headName, status: dept.isActive !== false ? "Active" : "Inactive" })
                        setIsAssignModalOpen(true)
                      }}
                    >
                      <UserPlus className="w-3.5 h-3.5 mr-2" />
                      Assign Staff
                    </Button>
                    <Button 
                      variant="ghost" 
                      className="col-span-1 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl h-10 px-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )})}
          </div>
        </div>

        {/* Quick Action */}
        <div className="space-y-4">
          <h2 className="text-lg font-black px-1">Quick Action</h2>
          <Card className="border border-border/40 shadow-none rounded-2xl bg-white overflow-hidden">
            <CardContent className="p-6">
              <div className="flex flex-col gap-1">
                <h4 className="font-bold text-sm">Export Department List</h4>
                <p className="text-sm text-muted-foreground font-medium">Download complete department database</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <CreateDepartmentModal isOpen={isCreateModalOpen} onOpenChange={setIsCreateModalOpen} />
      <EditDepartmentModal isOpen={isEditModalOpen} onOpenChange={setIsEditModalOpen} department={selectedDept} />
      <AssignStaffModal 
        isOpen={isAssignModalOpen} 
        onOpenChange={setIsAssignModalOpen} 
        departmentName={selectedDept?.name}
        departmentId={selectedDept?._id}
        onAssigned={() => api.get<DeptRow[]>("/departments").then((r) => setDepartments(Array.isArray(r.data) ? r.data : [])).catch(() => {})}
      />
    </div>
  )
}
