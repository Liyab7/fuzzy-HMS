"use client"

import * as React from "react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Pill, Clock } from "lucide-react"
import { api } from "@/lib/api"

interface PrescriptionRecord {
  _id?: string
  patient?: { firstName?: string; lastName?: string }
  medications?: { name?: string; dosage?: string }[]
  createdAt?: string
  status?: string
}

function formatRelative(d?: string) {
  if (!d) return "—"
  const diff = Math.floor((Date.now() - new Date(d).getTime()) / 60000)
  if (diff < 1) return "Just now"
  if (diff < 60) return `${diff} mins ago`
  const h = Math.floor(diff / 60)
  if (h < 24) return `${h} hour${h > 1 ? "s" : ""} ago`
  return `${Math.floor(h / 24)} days ago`
}

export function PendingPrescriptions() {
  const [prescriptions, setPrescriptions] = React.useState<PrescriptionRecord[]>([])

  React.useEffect(() => {
    api
      .get<PrescriptionRecord[]>("/prescriptions?status=pending")
      .then((r) => (Array.isArray(r.data) ? r.data.slice(0, 8) : []))
      .then(setPrescriptions)
      .catch(() => setPrescriptions([]))
  }, [])

  const displayList = prescriptions.map((px) => {
    const patientName = px.patient
      ? [px.patient.firstName, px.patient.lastName].filter(Boolean).join(" ")
      : "Patient"
    const med = px.medications?.[0]
    const medication = med ? `${med.name || ""} ${med.dosage || ""}`.trim() || "—"
    return {
      id: px._id || "",
      patient: patientName,
      medication,
      time: formatRelative(px.createdAt),
      status: "Normal" as const,
    }
  })

  return (
    <Card className="p-8 border-none shadow-sm bg-white/50 backdrop-blur-sm rounded-3xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-xl font-bold text-foreground">Pending Prescriptions</h2>
          <p className="text-sm text-muted-foreground font-medium">Recently submitted orders</p>
        </div>
        <Button variant="outline" className="rounded-xl border-border/60 font-bold text-xs uppercase tracking-wider hover:bg-primary/5 hover:text-primary transition-all">
          View All
        </Button>
      </div>

      <div className="space-y-6">
        {displayList.length === 0 && (
          <p className="text-sm text-muted-foreground py-6 text-center">No pending prescriptions</p>
        )}
        {displayList.map((px) => (
          <div key={px.id} className="flex items-center justify-between group">
            <div className="flex items-center gap-4">
              <Avatar className="h-12 w-12 ring-2 ring-primary/5">
                <AvatarFallback className="bg-primary/5 text-primary font-bold">
                  {px.patient.split(' ').map(n => n[0]).join('')}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-bold text-foreground leading-tight">{px.patient}</p>
                <div className="flex items-center gap-2 mt-1">
                  <Pill className="w-3.5 h-3.5 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground font-medium">{px.medication}</p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-6">
              <div className="text-right">
                <div className="flex items-center gap-1.5 justify-end">
                  <Clock className="w-3.5 h-3.5 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground font-medium">{px.time}</span>
                </div>
                <Badge 
                  variant="secondary" 
                  className={`mt-1.5 rounded-lg px-2.5 py-0.5 font-bold text-[10px] uppercase tracking-wider ${
                    px.status === 'Urgent' 
                      ? 'bg-destructive/10 text-destructive' 
                      : 'bg-primary/10 text-primary'
                  }`}
                >
                  {px.status}
                </Badge>
              </div>
              <Button className="rounded-xl px-6 bg-primary text-primary-foreground shadow-none hover:bg-primary/90 font-bold text-xs uppercase tracking-wider transition-all">
                Dispense
              </Button>
            </div>
          </div>
        ))}
      </div>
    </Card>
  )
}
