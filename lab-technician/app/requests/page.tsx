"use client"

import { Topbar } from "@/components/topbar"
import { RequestsList } from "@/components/requests-list"

export default function RequestsPage() {
  return (
    <div className="flex flex-col min-h-screen bg-[#f8f9fa]">
      <Topbar />
      
      <div className="p-10 space-y-8 max-w-[1400px] mx-auto w-full">
        <h2 className="text-xl font-bold text-foreground">Requests</h2>
        <RequestsList />
      </div>
    </div>
  )
}
