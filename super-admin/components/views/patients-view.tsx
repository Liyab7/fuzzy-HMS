"use client"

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

interface PatientsViewProps {
  onViewParticipant: () => void
}

export function PatientsView({ onViewParticipant }: PatientsViewProps) {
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
            {[
              { name: "Yaa Asantewaa", age: "53 yrs", progress: 50, points: 345, status: "On Track", statusColor: "green" },
              { name: "Yaa Asantewaa", age: "53 yrs", progress: 30, points: 345, status: "At Risk", statusColor: "orange" },
              { name: "Yaa Asantewaa", age: "53 yrs", progress: 80, points: 345, status: "On Track", statusColor: "green" },
              { name: "Yaa Asantewaa", age: "53 yrs", progress: 10, points: 345, status: "Inactive", statusColor: "red" },
            ].map((row, i) => (
              <TableRow key={i} className="border-gray-50 hover:bg-gray-50/50">
                <TableCell className="font-bold text-gray-900">{row.name}</TableCell>
                <TableCell className="text-gray-500 font-medium text-xs">{row.age}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Progress value={row.progress} className="h-1.5 flex-1 bg-gray-100" indicatorClassName="bg-primary" />
                    <span className="text-xs text-gray-400 w-8">{row.progress}%</span>
                  </div>
                </TableCell>
                <TableCell className="text-gray-500 font-medium text-xs">{row.points}/200</TableCell>
                <TableCell>
                  <Badge variant="outline" className={`
                    border-none font-medium text-[10px] px-2 uppercase tracking-wide
                    ${row.statusColor === 'green' ? 'bg-green-50 text-green-600' : ''}
                    ${row.statusColor === 'orange' ? 'bg-orange-50 text-orange-600' : ''}
                    ${row.statusColor === 'red' ? 'bg-red-50 text-red-600' : ''}
                  `}>
                    {row.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-gray-500 text-xs">2 hours ago</TableCell>
                <TableCell className="text-right">
                  <button 
                    className="text-blue-500 text-xs font-bold hover:underline"
                    onClick={onViewParticipant}
                  >
                    View Details
                  </button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
