"use client"

import * as React from "react"
import { StaffManagementLayout, StaffMember } from "@/components/staff-management-layout"
import { api } from "@/lib/api"

export default function LabTechniciansManagementPage() {
  const [staffData, setStaffData] = React.useState<StaffMember[]>([])
  const [isLoading, setIsLoading] = React.useState(true)

  React.useEffect(() => {
    api.get<{ firstName?: string; lastName?: string; department?: { name?: string }; role?: string }[]>("/users/role/LAB_TECHNICIAN")
      .then((r) => {
        const users = Array.isArray(r.data) ? r.data : []
        setStaffData(users.map((u) => ({
          name: `${u.firstName || ""} ${u.lastName || ""}`.trim() || "—",
          specialization: (u.department as { name?: string })?.name || u.role || "—",
          license: "—",
          schedule: "—",
          status: "Active",
        })))
      })
      .catch(() => setStaffData([]))
      .finally(() => setIsLoading(false))
  }, [])

  return (
    <StaffManagementLayout title="Lab Technician's Management" addButtonLabel="Add New Lab Technician" staffData={staffData} categoryName="Lab Technicians" isLoading={isLoading} />
  )
}
