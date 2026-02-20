"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { api } from "@/lib/api"

interface LabRequestRow {
  _id: string
  patient?: { firstName?: string; lastName?: string }
  requestedBy?: { firstName?: string; lastName?: string }
  status: string
  priority?: string
  clinicalNotes?: string
  createdAt?: string
  tests?: { name?: string; code?: string }[]
}

export function LabSections() {
  const [requests, setRequests] = useState<LabRequestRow[]>([])

  useEffect(() => {
    api.get<LabRequestRow[]>("/lab/requests").then((r) => setRequests(Array.isArray(r.data) ? r.data : [])).catch(() => setRequests([]))
  }, [])

  const pendingRequests = requests.filter((r) => r.status === "pending")
  const inProgressRequests = requests.filter((r) => ["sample-collected", "in-progress"].includes(r.status))

  const patientName = (r: LabRequestRow) => r.patient ? [r.patient.firstName, r.patient.lastName].filter(Boolean).join(" ") : "—"
  const doctorName = (r: LabRequestRow) => r.requestedBy ? `Dr. ${[r.requestedBy.firstName, r.requestedBy.lastName].filter(Boolean).join(" ")}` : "—"
  const testNames = (r: LabRequestRow) => (r.tests || []).map((t) => t.name || t.code || "—").filter(Boolean).join(", ") || "—"
  const dateStr = (r: LabRequestRow) => r.createdAt ? new Date(r.createdAt).toLocaleString() : "—"

  return (
    <div className="space-y-8">
      {/* Requests Section */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-foreground">Requests</h2>
          <Link href="/requests">
            <Button variant="link" className="text-[#16a34a] font-bold p-0 h-auto">View All</Button>
          </Link>
        </div>
        <div className="grid gap-4">
          {pendingRequests.length === 0 && <p className="text-muted-foreground py-4">No pending requests</p>}
          {pendingRequests.slice(0, 5).map((request) => (
            <Card key={request._id} className="p-6 border-none shadow-sm bg-white rounded-xl relative">
              <div className="flex justify-between items-start mb-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-bold text-foreground">{patientName(request)}</h3>
                    {(request.priority === "urgent" || request.priority === "stat") && <Badge className="bg-orange-100 text-orange-600 hover:bg-orange-100 font-bold border-none px-3">Urgent</Badge>}
                    <Badge className="bg-red-50 text-red-500 hover:bg-red-50 font-bold border-none px-3">Pending</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground font-medium">Request ID: {request._id.slice(-8)}</p>
                </div>
              </div>
              
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground font-medium">
                  <span>Requested by: <span className="text-foreground">{doctorName(request)}</span></span>
                  <span>{dateStr(request)}</span>
                </div>
                
                <Badge className="bg-green-50 text-green-600 hover:bg-green-50 font-bold border-none px-4 py-1">{testNames(request)}</Badge>
                
                {request.clinicalNotes && (
                <div>
                  <h4 className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider mb-1">Additional Notes</h4>
                  <p className="text-sm text-muted-foreground font-medium leading-relaxed italic">{request.clinicalNotes}</p>
                </div>
                )}

                <div className="flex justify-end gap-3 mt-2">
                  <Link href={`/requests?request=${request._id}`}>
                    <Button className="bg-[#2563eb] hover:bg-blue-700 text-white font-bold rounded-lg px-6">Create Sample</Button>
                  </Link>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Pending Lab Results Section */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-foreground">Pending Lab Results</h2>
          <Link href="/requests">
            <Button variant="link" className="text-[#16a34a] font-bold p-0 h-auto">View All</Button>
          </Link>
        </div>
        <Card className="p-2 border-none shadow-sm bg-white rounded-2xl overflow-hidden">
          <div className="divide-y divide-gray-50">
            {inProgressRequests.length === 0 && <div className="p-6 text-muted-foreground">No requests in progress</div>}
            {inProgressRequests.slice(0, 5).map((r) => {
              const statusColor = r.status === "in-progress" ? "bg-green-100 text-green-700" : r.status === "sample-collected" ? "bg-blue-100 text-blue-700" : "bg-gray-100 text-gray-700"
              const statusLabel = r.status === "in-progress" ? "In-progress" : r.status === "sample-collected" ? "Sample collected" : r.status
              return (
              <div key={r._id} className="flex items-center justify-between p-6 bg-white last:border-b-0 border-b border-gray-50 hover:bg-gray-50 transition-colors rounded-xl mb-1 last:mb-0">
                <div className="space-y-1">
                  <h4 className="font-bold text-foreground">{patientName(r)} - {testNames(r)}</h4>
                  <p className="text-sm text-muted-foreground font-medium">{r.clinicalNotes || "—"}</p>
                </div>
                <Badge className={`${statusColor} font-bold border-none px-4 py-1.5 rounded-full text-[11px] uppercase tracking-wide`}>
                  {statusLabel}
                </Badge>
              </div>
            )})}
          </div>
        </Card>
      </section>
    </div>
  )
}
