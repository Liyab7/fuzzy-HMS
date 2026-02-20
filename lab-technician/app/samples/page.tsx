"use client"

import { Topbar } from "@/components/topbar"
import { SampleManagement } from "@/components/sample-management"

export default function SamplesPage() {
  return (
    <div className="flex flex-col min-h-screen bg-[#f8f9fa]">
      <Topbar />
      
      <div className="p-10 space-y-8 max-w-[1400px] mx-auto w-full">
        <SampleManagement />
      </div>
    </div>
  )
}
