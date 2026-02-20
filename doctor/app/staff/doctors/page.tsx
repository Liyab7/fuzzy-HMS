"use client"

import * as React from "react"
import { StaffManagementLayout, StaffMember } from "@/components/staff-management-layout"
import { api } from "@/lib/api"

const ROLE = "DOCTOR"
const TITLE = "Doctor's Management"

export default function DoctorsManagementPage() {
  const [staffData, setStaffData] = React.useState<StaffMember[]>([])
  const [isLoading, setIsLoading] = React.useState(true)

  React.useEffect(() => {
    api.get<{ firstName?: string; lastName?: string; department?: { name?: string }; role?: string }[]>(`/users/role/${ROLE}`)
      .then((r) => {
        const users = Array.isArray(r.data) ? r.data : []
        setStaffData(users.map((u) => ({
          name: u.role === "DOCTOR" ? `Dr. ${u.firstName || ""} ${u.lastName || ""}`.trim() : `${u.firstName || ""} ${u.lastName || ""}`.trim() || "—",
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
      addButtonLabel="Add New Doctor"
      staffData={staffData}
      categoryName="Doctors"
      isLoading={isLoading}
    />
  )
}
