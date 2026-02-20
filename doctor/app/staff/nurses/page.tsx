"use client"

import * as React from "react"
import { StaffManagementLayout, StaffMember } from "@/components/staff-management-layout"
import { api } from "@/lib/api"

const ROLE = "NURSE"
const TITLE = "Nurse's Management"

export default function NursesManagementPage() {
  const [staffData, setStaffData] = React.useState<StaffMember[]>([])
  const [isLoading, setIsLoading] = React.useState(true)

  React.useEffect(() => {
    api.get<{ firstName?: string; lastName?: string; department?: { name?: string }; role?: string }[]>(`/users/role/${ROLE}`)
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
    <StaffManagementLayout
      title={TITLE}
      addButtonLabel="Add New Nurse"
      staffData={staffData}
      categoryName="Nurses"
      isLoading={isLoading}
    />
  )
}
