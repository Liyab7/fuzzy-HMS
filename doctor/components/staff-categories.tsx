"use client"

import * as React from "react"
import Link from "next/link"
import { UserRound, FlaskConical, Pill, Plus, Edit2, Users } from "lucide-react"
import { api } from "@/lib/api"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

const roleKeys = ["DOCTOR", "NURSE", "LAB_TECHNICIAN", "PHARMACIST"] as const
const staffTypes = [
  { title: "Doctors", role: "DOCTOR" as const, icon: Users, color: "bg-green-50 text-green-500", iconColor: "text-green-500", href: "/staff/doctors" },
  { title: "Nurses", role: "NURSE" as const, icon: UserRound, color: "bg-red-50 text-red-500", iconColor: "text-red-500", href: "/staff/nurses" },
  { title: "Lab Technicians", role: "LAB_TECHNICIAN" as const, icon: FlaskConical, color: "bg-blue-50 text-blue-500", iconColor: "text-blue-500", href: "/staff/lab-technicians" },
  { title: "Pharmacists", role: "PHARMACIST" as const, icon: Pill, color: "bg-orange-50 text-orange-500", iconColor: "text-orange-500", href: "/staff/pharmacists" },
]

export function StaffCategories() {
  const [counts, setCounts] = React.useState<Record<string, number>>({ DOCTOR: 0, NURSE: 0, LAB_TECHNICIAN: 0, PHARMACIST: 0 })
  React.useEffect(() => {
    Promise.all(roleKeys.map((r) => api.get<unknown[]>(`/users/role/${r}`).then((res) => [r, Array.isArray(res.data) ? res.data.length : 0])))
      .then((results) => setCounts(Object.fromEntries(results)))
      .catch(() => {})
  }, [])

  return (
    <div className="space-y-4">
      {staffTypes.map((staff, i) => (
        <Card key={i} className="border border-border/40 shadow-none rounded-xl overflow-hidden hover:border-primary/20 transition-all group">
          <CardContent className="p-4 relative">
            <div className="flex items-start gap-4">
              <div className={`w-12 h-12 rounded-xl ${staff.color} flex items-center justify-center transition-transform group-hover:scale-110`}>
                <staff.icon className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-bold text-muted-foreground transition-colors group-hover:text-foreground">{staff.title}</p>
                <h3 className="text-2xl font-black text-foreground">{String(counts[staff.role] ?? 0)}</h3>
                {staff.href ? (
                  <Link href={staff.href} className="flex items-center gap-1.5 text-blue-500 hover:text-blue-600 transition-colors mt-2">
                    <Edit2 className="w-3.5 h-3.5" />
                    <span className="text-[11px] font-bold uppercase tracking-wider">Manage</span>
                  </Link>
                ) : (
                  <button className="flex items-center gap-1.5 text-blue-500 hover:text-blue-600 transition-colors mt-2">
                    <Edit2 className="w-3.5 h-3.5" />
                    <span className="text-[11px] font-bold uppercase tracking-wider">Manage</span>
                  </button>
                )}
              </div>
            </div>
            <button className="absolute top-4 right-4 text-blue-500 hover:bg-blue-50 p-1 rounded-full transition-all">
              <Plus className="w-5 h-5" />
            </button>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
