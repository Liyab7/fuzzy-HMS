"use client"

import * as React from "react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { api } from "@/lib/api"

interface LabReq {
  _id?: string
  patient?: { _id?: string; firstName?: string; lastName?: string }
  requestedBy?: { firstName?: string; lastName?: string }
  status?: string
  priority?: string
  tests?: { name?: string }[]
  clinicalNotes?: string
  createdAt?: string
}

export function RequestsList() {
  const [items, setItems] = React.useState<LabReq[]>([])

  React.useEffect(() => {
    api.get<LabReq[]>("/lab/requests").then((r) => setItems(Array.isArray(r.data) ? r.data : [])).catch(() => setItems([]))
  }, [])

  return (
    <div className="space-y-6">
      {items.length === 0 && <div className="py-12 text-center text-gray-500">No lab requests</div>}
      {items.map((request) => {
        const patientName = request.patient ? [request.patient.firstName, request.patient.lastName].filter(Boolean).join(" ") : "—"
        const patientId = request.patient?._id ? String(request.patient._id).slice(-8) : "—"
        const requestedBy = request.requestedBy ? [request.requestedBy.firstName, request.requestedBy.lastName].filter(Boolean).join(" ") : "—"
        const testName = request.tests?.[0]?.name || request.tests?.map((t) => t.name).filter(Boolean).join(", ") || "—"
        const dateStr = request.createdAt ? new Date(request.createdAt).toLocaleString() : "—"
        return (
        <Card key={request._id} className="p-8 border border-border/40 shadow-none bg-white rounded-xl">
          <div className="flex flex-col space-y-4">
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-xl font-bold text-foreground">{patientName}</h3>
                  {request.priority === "urgent" || request.priority === "stat" ? (
                    <Badge className="bg-orange-100 text-orange-600 hover:bg-orange-100 font-bold border-none px-3 rounded-full text-[10px] uppercase">Urgent</Badge>
                  ) : null}
                  <Badge className={`${
                    request.status === "pending" ? "bg-red-50 text-red-500 hover:bg-red-50" : "bg-blue-50 text-blue-500 hover:bg-blue-50"
                  } font-bold border-none px-3 rounded-full text-[10px] uppercase`}>
                    {request.status || "—"}
                  </Badge>
                </div>
                <p className="text-sm text-gray-500 font-medium">Patient ID: {patientId} | Request ID: {String(request._id || "").slice(-8)}</p>
              </div>
            </div>

            <div className="flex items-center gap-6 text-sm text-gray-500 font-medium">
              <p>Requested by: <span className="text-foreground">{requestedBy}</span></p>
              <p>{dateStr}</p>
            </div>

            <Badge className="bg-green-50 text-green-600 hover:bg-green-50 font-bold border-none px-4 py-1.5 w-fit rounded-lg">
              {testName}
            </Badge>

            <div className="space-y-2">
              <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider">Additional Notes</h4>
              <p className="text-sm text-gray-500 font-medium leading-relaxed italic">
                {request.clinicalNotes || "—"}
              </p>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              {request.status === "pending" ? (
                <>
                  <Button className="bg-[#22c55e] hover:bg-green-600 text-white font-bold rounded-lg px-8 h-10">Accept</Button>
                  <Button className="bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg px-8 h-10">Decline</Button>
                </>
              ) : (
                <Button className="bg-[#2563eb] hover:bg-blue-700 text-white font-bold rounded-lg px-8 h-10">Create Sample</Button>
              )}
            </div>
          </div>
        </Card>
      )})}
    </div>
  )
}
