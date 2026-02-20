"use client"

import { Topbar } from "@/components/topbar"
import { InventoryManagement } from "@/components/inventory-management"

export default function InventoryPage() {
  return (
    <div className="flex flex-col min-h-screen bg-[#f8f9fa]">
      <Topbar />
      
      <div className="p-10 space-y-8 max-w-[1400px] mx-auto w-full">
        <InventoryManagement />
      </div>
    </div>
  )
}
