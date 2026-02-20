"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { api } from "@/lib/api"

interface MemberRow {
  _id?: string
  enrollmentDate?: string
  patient?: { firstName?: string; lastName?: string }
  plan?: { name?: string }
}

export function MembersManagement({ onViewProfile }: { onViewProfile: (member: any) => void }) {
  const [members, setMembers] = React.useState<MemberRow[]>([])

  React.useEffect(() => {
    api.get<MemberRow[]>("/health-connect/members").then((r) => setMembers(Array.isArray(r.data) ? r.data : [])).catch(() => setMembers([]))
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-black text-foreground uppercase tracking-wider">Member Management</h3>
        <Button variant="outline" className="border-border/60 hover:bg-muted/30 font-bold rounded-xl px-4 h-11 shadow-none text-[10px] uppercase tracking-widest">
          Send Renewal Reminders
        </Button>
      </div>

      <div className="border border-border/40 rounded-2xl bg-white overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/30">
            <TableRow className="hover:bg-transparent border-border/40">
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-muted-foreground h-12">Name</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-muted-foreground h-12">Plan</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-muted-foreground h-12">Join Date</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-muted-foreground h-12">Utilization</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-muted-foreground h-12">Status</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-muted-foreground h-12 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {members.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="py-12 text-center text-muted-foreground">No members found</TableCell>
              </TableRow>
            )}
            {members.map((member) => {
              const name = member.patient ? [member.patient.firstName, member.patient.lastName].filter(Boolean).join(" ") : "—"
              const planName = member.plan?.name || "—"
              const joinDate = member.enrollmentDate ? new Date(member.enrollmentDate).toISOString().slice(0, 10) : "—"
              return (
              <TableRow key={member._id} className="border-border/40 hover:bg-muted/5 transition-colors">
                <TableCell className="text-sm font-bold text-foreground py-4">{name}</TableCell>
                <TableCell className="text-sm font-bold text-muted-foreground py-4">{planName}</TableCell>
                <TableCell className="text-sm font-bold text-muted-foreground py-4">{joinDate}</TableCell>
                <TableCell className="py-4">
                  <Badge variant="outline" className="border-none shadow-none font-black text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-lg bg-green-100 text-green-600">
                    —
                  </Badge>
                </TableCell>
                <TableCell className="py-4">
                  <span className="text-sm font-bold text-green-600">Active</span>
                </TableCell>
                <TableCell className="text-right py-4">
                  <Button 
                    variant="link" 
                    onClick={() => onViewProfile({ ...member, name, plan: planName, joinDate, status: "Active" })}
                    className="text-primary font-black text-[10px] uppercase tracking-widest p-0 h-auto hover:no-underline hover:text-primary/80"
                  >
                    View Profile
                  </Button>
                </TableCell>
              </TableRow>
            )})}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
