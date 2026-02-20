"use client"

import { Topbar } from "@/components/topbar"
import { PendingRequests } from "@/components/pending-requests"

export default function PendingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-[#f8f9fa]">
      <Topbar />
      
      <div className="p-10 space-y-8 max-w-[1400px] mx-auto w-full">
        <PendingRequests />
      </div>
    </div>
  )
}
