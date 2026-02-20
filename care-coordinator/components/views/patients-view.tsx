"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { ChevronDown } from "lucide-react"
import { api } from "@/lib/api"

interface PatientRow {
  _id?: string
  pvid?: string
  user?: { _id?: string; firstName?: string; lastName?: string; email?: string }
  hospital?: { name?: string }
}

interface PatientsViewProps {
  onViewParticipant: (p: { _id?: string; firstName?: string; lastName?: string; email?: string }) => void
}

export function PatientsView({ onViewParticipant }: PatientsViewProps) {
  const [patients, setPatients] = React.useState<PatientRow[]>([])

  React.useEffect(() => {
    api.get<{ patients?: PatientRow[] }>("/patients?limit=50")
      .then((r) => setPatients(Array.isArray(r.data?.patients) ? r.data.patients : []))
      .catch(() => setPatients([]))
  }, [])

  const toParticipant = (p: PatientRow) => ({
    _id: p.user?._id || p._id,
    firstName: p.user?.firstName,
    lastName: p.user?.lastName,
    email: p.user?.email,
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900">Patient Management</h2>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="border-gray-200 text-gray-600 gap-2">
            All Programs
            <ChevronDown className="w-4 h-4 text-gray-400" />
          </Button>
          <Button variant="outline" className="border-gray-200 text-gray-600">
            Export
          </Button>
        </div>
      </div>

      <div className="bg-white border border-gray-100 rounded-xl overflow-hidden shadow-sm">
        <Table>
          <TableHeader className="bg-gray-50/50">
            <TableRow className="border-gray-100 hover:bg-transparent">
              <TableHead className="font-medium text-gray-500 text-xs uppercase tracking-wider">Participants</TableHead>
              <TableHead className="font-medium text-gray-500 text-xs uppercase tracking-wider">Hospital</TableHead>
              <TableHead className="font-medium text-gray-500 text-xs uppercase tracking-wider w-[30%]">Progress</TableHead>
              <TableHead className="font-medium text-gray-500 text-xs uppercase tracking-wider">Points Earned</TableHead>
              <TableHead className="font-medium text-gray-500 text-xs uppercase tracking-wider">Status</TableHead>
              <TableHead className="font-medium text-gray-500 text-xs uppercase tracking-wider">Last Activity</TableHead>
              <TableHead className="font-medium text-gray-500 text-xs uppercase tracking-wider text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {patients.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="text-center text-gray-500 py-8">No patients found</TableCell>
              </TableRow>
            )}
            {patients.map((p) => {
              const name = [p.user?.firstName, p.user?.lastName].filter(Boolean).join(" ") || "—"
              return (
                <TableRow key={p._id} className="border-gray-50 hover:bg-gray-50/50">
                  <TableCell className="font-bold text-gray-900">{name}</TableCell>
                  <TableCell className="text-gray-500 font-medium text-xs">{p.hospital?.name || "—"}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Progress value={0} className="h-1.5 flex-1 bg-gray-100" indicatorClassName="bg-primary" />
                      <span className="text-xs text-gray-400 w-8">—</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-gray-500 font-medium text-xs">—/200</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="border-none font-medium text-[10px] px-2 uppercase tracking-wide bg-green-50 text-green-600">
                      Active
                    </Badge>
                  </TableCell>
                  <TableCell className="text-gray-500 text-xs">—</TableCell>
                  <TableCell className="text-right">
                    <button className="text-blue-500 text-xs font-bold hover:underline" onClick={() => onViewParticipant(toParticipant(p))}>
                      View Details
                    </button>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
