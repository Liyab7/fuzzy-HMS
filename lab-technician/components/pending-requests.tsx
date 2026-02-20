"use client"

import React, { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog"
import { Upload, X } from "lucide-react"
import { api } from "@/lib/api"

interface LabReq {
  _id?: string
  patient?: { _id?: string; firstName?: string; lastName?: string }
  tests?: { name?: string }[]
  status?: string
  priority?: string
}

function priorityColor(p: string) {
  if (p === "urgent" || p === "stat") return "bg-red-50 text-red-500 border-red-100"
  return "bg-blue-50 text-blue-500 border-blue-100"
}

export function PendingRequests() {
  const [isProcessModalOpen, setIsProcessModalOpen] = useState(false)
  const [selectedReq, setSelectedReq] = useState<LabReq | null>(null)
  const [pendingRequests, setPendingRequests] = useState<LabReq[]>([])
  const [notes, setNotes] = useState("")
  const [saving, setSaving] = useState(false)

  const fetchPending = () => {
    api.get<LabReq[]>("/lab/requests")
      .then((r) => {
        const arr = Array.isArray(r.data) ? r.data : []
        setPendingRequests(arr.filter((x) => x.status === "pending"))
      })
      .catch(() => setPendingRequests([]))
  }

  useEffect(() => {
    fetchPending()
  }, [])

  const handleMarkCompleted = async () => {
    if (!selectedReq?._id) return
    setSaving(true)
    try {
      await api.post("/lab/results", { requestId: selectedReq._id, results: [], notes })
      setNotes("")
      setIsProcessModalOpen(false)
      setSelectedReq(null)
      fetchPending()
    } catch {
      // error
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-foreground">Pending Lab Requests</h2>

      <Card className="border border-border/40 shadow-none bg-white rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-gray-50 bg-gray-50/30">
                <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase">Patient</th>
                <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase">Test Type</th>
                <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase">Sample ID</th>
                <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase">Status</th>
                <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase">Priority</th>
                <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {pendingRequests.length === 0 && (
                <tr><td colSpan={6} className="py-12 text-center text-gray-500">No pending requests</td></tr>
              )}
              {pendingRequests.map((req) => {
                const patientName = req.patient ? [req.patient.firstName, req.patient.lastName].filter(Boolean).join(" ") : "—"
                const testNames = req.tests?.map((t) => t.name).filter(Boolean).join(", ") || "—"
                return (
                <tr key={req._id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-6">
                    <div>
                      <p className="text-sm font-bold text-gray-900">{patientName}</p>
                      <p className="text-[10px] text-gray-400 font-bold uppercase">{req.patient?._id ? String(req.patient._id).slice(-8) : "—"}</p>
                    </div>
                  </td>
                  <td className="px-6 py-6 text-sm font-bold text-gray-700">{testNames}</td>
                  <td className="px-6 py-6 text-sm font-bold text-gray-700">{String(req._id || "").slice(-8)}</td>
                  <td className="px-6 py-6">
                    <Badge variant="secondary" className="bg-gray-100 text-gray-500 font-bold border-none px-3 rounded-lg text-[10px] uppercase">
                      {req.status || "—"}
                    </Badge>
                  </td>
                  <td className="px-6 py-6">
                    <Badge className={`${priorityColor(req.priority || "routine")} font-bold border px-3 rounded-lg text-[10px] uppercase`}>
                      {req.priority || "—"}
                    </Badge>
                  </td>
                  <td className="px-6 py-6">
                    <Button 
                      onClick={() => {
                        setSelectedReq(req);
                        setIsProcessModalOpen(true);
                      }}
                      className="bg-[#2563eb] hover:bg-blue-700 text-white font-bold rounded-lg px-6 h-9 text-xs"
                    >
                      Process
                    </Button>
                  </td>
                </tr>
              )})}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Process Lab Test Modal */}
      <Dialog open={isProcessModalOpen} onOpenChange={setIsProcessModalOpen}>
        <DialogContent showCloseButton={false} className="max-w-2xl p-0 border-none rounded-xl overflow-hidden max-h-[90vh] flex flex-col">
          <div className="p-8 bg-white overflow-y-auto flex-1">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-bold text-gray-900">Process Lab Test</h2>
              <button onClick={() => setIsProcessModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-6">
              {/* Patient Information Section */}
              <div className="bg-blue-50/40 p-6 rounded-xl border border-blue-100/50 space-y-2">
                <h4 className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-3">Patient Information</h4>
                <div className="space-y-1">
                  <p className="text-[11px] font-medium text-blue-400">Name: <span className="text-blue-700 font-bold">{selectedReq?.patient ? [selectedReq.patient.firstName, selectedReq.patient.lastName].filter(Boolean).join(" ") : "—"}</span></p>
                  <p className="text-[11px] font-medium text-blue-400">ID: <span className="text-blue-700 font-bold">{selectedReq?.patient?._id ? String(selectedReq.patient._id).slice(-8) : "—"}</span></p>
                  <p className="text-[11px] font-medium text-blue-400">Test: <span className="text-blue-700 font-bold">{selectedReq?.tests?.map((t) => t.name).filter(Boolean).join(", ") || "—"}</span></p>
                </div>
              </div>

              {/* Clinical Information Section */}
              <div className="bg-purple-50/40 p-6 rounded-xl border border-purple-100/50 space-y-2">
                <h4 className="text-xs font-bold text-purple-600 uppercase tracking-wider mb-3">Clinical Information</h4>
                <div className="space-y-1">
                  <p className="text-[11px] font-medium text-purple-400">Sample ID: <span className="text-purple-700 font-bold">{selectedReq?._id ? String(selectedReq._id).slice(-8) : "—"}</span></p>
                  <p className="text-[11px] font-medium text-purple-400">Priority: <span className="text-purple-700 font-bold">{selectedReq?.priority || "Normal"}</span></p>
                </div>
              </div>

              {/* Upload Section */}
              <div className="space-y-3">
                <Label className="text-xs font-bold text-gray-700">Upload Result (PDF/Image) *</Label>
                <div className="border-2 border-dashed border-gray-100 rounded-xl p-10 flex flex-col items-center justify-center gap-3 bg-gray-50/30 hover:bg-gray-50/50 transition-colors cursor-pointer group">
                  <div className="bg-white p-3 rounded-full shadow-sm group-hover:scale-110 transition-transform">
                    <Upload className="w-6 h-6 text-gray-400" />
                  </div>
                  <p className="text-xs font-bold text-blue-500">Choose file</p>
                </div>
              </div>

              {/* Checkboxes Section */}
              <div className="space-y-3">
                <div className="bg-orange-50/40 p-4 rounded-xl border border-orange-100/50 flex items-start gap-4">
                  <Checkbox id="verify" className="mt-1 border-orange-300 data-[state=checked]:bg-orange-500 data-[state=checked]:border-orange-500" />
                  <div className="space-y-1">
                    <Label htmlFor="verify" className="text-xs font-bold text-orange-700">Verify Results</Label>
                    <p className="text-[10px] text-orange-600 leading-relaxed font-medium">I confirm that I have reviewed the results values, cross checked with quality control standards, and verified the accuracy of this test results.</p>
                  </div>
                </div>

                <div className="bg-red-50/40 p-4 rounded-xl border border-red-100/50 flex items-start gap-4">
                  <Checkbox id="flag" className="mt-1 border-red-300 data-[state=checked]:bg-red-500 data-[state=checked]:border-red-500" />
                  <div className="space-y-1">
                    <Label htmlFor="flag" className="text-xs font-bold text-red-700">Flag as critical/Abnormal Result</Label>
                    <p className="text-[10px] text-red-600 leading-relaxed font-medium">Check this box if the result is outside normal range or require immediate physician attention</p>
                  </div>
                </div>
              </div>

              {/* Technical Notes Section */}
              <div className="space-y-3">
                <Label className="text-xs font-bold text-gray-700">Technical Notes</Label>
                <Textarea 
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full min-h-[120px] rounded-xl bg-gray-50/30 border border-gray-100 p-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all placeholder:text-gray-300 font-medium"
                  placeholder="Enter technical observations, or any relevant information"
                />
              </div>

              {/* Modal Footer Buttons */}
              <div className="flex gap-4 pt-4">
                <Button 
                  disabled={saving}
                  onClick={handleMarkCompleted}
                  className="flex-[2] bg-[#22c55e] hover:bg-green-600 text-white font-bold rounded-lg h-12 shadow-none disabled:opacity-50"
                >
                  {saving ? "Saving…" : "Mark as Completed"}
                </Button>
                <Button 
                  onClick={() => setIsProcessModalOpen(false)}
                  className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-500 font-bold rounded-lg h-12 shadow-none border-none"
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
