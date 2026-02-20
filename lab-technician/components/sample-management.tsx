"use client"

import React, { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ChevronDown, Plus, Info, Calendar as CalendarIcon, Clock, X } from "lucide-react"
import { api } from "@/lib/api"

interface LabReq {
  _id?: string
  patient?: { _id?: string; firstName?: string; lastName?: string }
  status?: string
  sampleCollectedAt?: string
}

function statusColor(s: string) {
  if (s === "sample-collected") return "bg-purple-50 text-purple-600 border-purple-100"
  if (s === "in-progress") return "bg-orange-50 text-orange-600 border-orange-100"
  if (s === "completed") return "bg-green-50 text-green-600 border-green-100"
  return "bg-blue-50 text-blue-600 border-blue-100"
}

export function SampleManagement() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [samples, setSamples] = useState<LabReq[]>([])
  const [pendingRequests, setPendingRequests] = useState<LabReq[]>([])
  const [selectedRequestId, setSelectedRequestId] = useState("")
  const [submitting, setSubmitting] = useState(false)

  const fetchSamples = () => {
    api.get<LabReq[]>("/lab/requests").then((r) => {
      const arr = Array.isArray(r.data) ? r.data : []
      setSamples(arr.filter((x) => x.status === "sample-collected" || x.status === "in-progress" || x.status === "completed"))
    }).catch(() => setSamples([]))
  }

  useEffect(() => { fetchSamples() }, [])

  useEffect(() => {
    if (isModalOpen) {
      api.get<LabReq[]>("/lab/requests").then((r) => {
        const arr = Array.isArray(r.data) ? r.data : []
        setPendingRequests(arr.filter((x) => x.status === "pending"))
      }).catch(() => setPendingRequests([]))
    }
  }, [isModalOpen])

  const handleCollectSample = async () => {
    if (!selectedRequestId) return
    setSubmitting(true)
    try {
      await api.post(`/lab/requests/${selectedRequestId}/collect-sample`)
      setSelectedRequestId("")
      setIsModalOpen(false)
      fetchSamples()
    } catch {} finally { setSubmitting(false) }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-foreground">Sample Management</h2>
        <Button 
          onClick={() => setIsModalOpen(true)}
          className="bg-[#2563eb] hover:bg-blue-700 text-white font-bold rounded-lg px-6 h-11"
        >
          Create New Sample
        </Button>
      </div>

      <Card className="border border-border/40 shadow-none bg-white rounded-xl overflow-hidden">
        <div className="p-6 border-b border-gray-50 bg-gray-50/30">
          <h3 className="text-sm font-bold text-gray-900">Sample Tracking</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-gray-50">
                <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase">Sample ID</th>
                <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase">Barcode</th>
                <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase">Patient</th>
                <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase">Collected</th>
                <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase text-center">Status</th>
                <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {samples.length === 0 && (
                <tr><td colSpan={6} className="py-12 text-center text-gray-500">No samples</td></tr>
              )}
              {samples.map((sample) => {
                const patientName = sample.patient ? [sample.patient.firstName, sample.patient.lastName].filter(Boolean).join(" ") : "—"
                const collected = sample.sampleCollectedAt ? new Date(sample.sampleCollectedAt).toLocaleString() : "—"
                const st = sample.status || ""
                return (
                <tr key={sample._id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-6 text-sm font-bold text-gray-700">{String(sample._id || "").slice(-8)}</td>
                  <td className="px-6 py-6 text-sm font-bold text-gray-700">—</td>
                  <td className="px-6 py-6">
                    <div>
                      <p className="text-sm font-bold text-gray-900">{patientName}</p>
                      <p className="text-[10px] text-gray-400 font-bold uppercase">{sample.patient?._id ? String(sample.patient._id).slice(-8) : "—"}</p>
                    </div>
                  </td>
                  <td className="px-6 py-6 text-sm font-bold text-gray-700">{collected}</td>
                  <td className="px-6 py-6 text-center">
                    <Badge className={`${statusColor(st)} font-bold border px-3 rounded-lg text-[10px] uppercase`}>
                      {st || "—"}
                    </Badge>
                  </td>
                  <td className="px-6 py-6 text-center">
                    <Button variant="outline" className="h-10 rounded-lg px-4 border-gray-200 text-sm font-bold text-gray-700 hover:bg-gray-50 flex items-center gap-2 mx-auto">
                      {st ? st.charAt(0).toUpperCase() + st.slice(1) : "—"} <ChevronDown className="w-4 h-4 text-gray-400" />
                    </Button>
                  </td>
                </tr>
              )})}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Create New Sample Modal - Select pending request and mark sample collected */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent showCloseButton={false} className="max-w-2xl p-0 border-none rounded-xl overflow-hidden max-h-[90vh] flex flex-col">
          <div className="p-8 bg-white overflow-y-auto flex-1 relative">
            <button onClick={() => setIsModalOpen(false)} className="absolute right-8 top-8 text-gray-400 hover:text-gray-600 z-10">
              <X className="w-5 h-5" />
            </button>
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900">Collect Sample</h2>
              <p className="text-sm text-gray-500 mt-1">Select a pending request to mark sample as collected</p>
            </div>

            <div className="space-y-8">
              <section className="space-y-4">
                <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider">Pending Lab Request</h4>
                <Select value={selectedRequestId} onValueChange={setSelectedRequestId}>
                  <SelectTrigger className="h-11 rounded-lg bg-gray-50/50 border-gray-100">
                    <SelectValue placeholder="Select pending request" />
                  </SelectTrigger>
                  <SelectContent>
                    {pendingRequests.map((req) => {
                      const patientName = req.patient ? [req.patient.firstName, req.patient.lastName].filter(Boolean).join(" ") : "—"
                      return (
                        <SelectItem key={req._id} value={req._id!}>
                          {patientName} - {String(req._id).slice(-8)}
                        </SelectItem>
                      )
                    })}
                  </SelectContent>
                </Select>
                {pendingRequests.length === 0 && <p className="text-sm text-gray-500">No pending requests</p>}
              </section>

              <div className="bg-blue-50/50 p-6 rounded-lg border border-blue-100">
                <p className="text-[11px] text-blue-700 font-medium leading-relaxed">
                  This will mark the selected request as sample collected and record the collection timestamp.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4 pt-4">
                <Button 
                  disabled={!selectedRequestId || submitting}
                  onClick={handleCollectSample}
                  className="flex-1 bg-[#22c55e] hover:bg-green-600 text-white font-bold rounded-lg h-12 disabled:opacity-50"
                >
                  {submitting ? "Collecting…" : "Collect Sample"}
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 border-gray-200 text-gray-500 font-bold rounded-lg h-12"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
