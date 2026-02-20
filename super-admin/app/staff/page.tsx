"use client"

import { Topbar } from "@/components/topbar"
import { StaffCategories } from "@/components/staff-categories"
import { StaffInfoBoxes } from "@/components/staff-info-boxes"

export default function StaffPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Topbar />
      
      <div className="p-8 space-y-8">
        <StaffCategories />
        <StaffInfoBoxes />
      </div>
    </div>
  )
}
