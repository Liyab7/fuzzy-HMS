"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { api } from "@/lib/api"

interface CreateProgramModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreated?: () => void
}

export function CreateProgramModal({ open, onOpenChange, onCreated }: CreateProgramModalProps) {
  const [name, setName] = React.useState("")
  const [description, setDescription] = React.useState("")
  const [startDate, setStartDate] = React.useState("")
  const [durationWeeks, setDurationWeeks] = React.useState("")
  const [maxParticipants, setMaxParticipants] = React.useState("")
  const [submitting, setSubmitting] = React.useState(false)

  const reset = () => {
    setName("")
    setDescription("")
    setStartDate("")
    setDurationWeeks("")
    setMaxParticipants("")
  }

  const handleCreate = async () => {
    if (!name.trim() || !startDate || !durationWeeks) return
    const duration = parseInt(durationWeeks, 10) || 12
    const start = new Date(startDate)
    const end = new Date(start)
    end.setDate(end.getDate() + duration * 7)
    setSubmitting(true)
    try {
      await api.post("/wellness/programs", {
        name: name.trim(),
        description: description.trim() || undefined,
        startDate: start.toISOString(),
        endDate: end.toISOString(),
        maxParticipants: maxParticipants ? parseInt(maxParticipants, 10) : undefined,
      })
      onCreated?.()
      reset()
      onOpenChange(false)
    } catch {
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Program</DialogTitle>
        </DialogHeader>
        <div className="grid gap-6 py-4">
          <div className="grid gap-2">
            <Label htmlFor="name">Program Name *</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g Weight Management Program" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Program overview" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="startDate">Start Date *</Label>
              <Input id="startDate" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="duration">Duration (weeks) *</Label>
              <Input id="duration" type="number" value={durationWeeks} onChange={(e) => setDurationWeeks(e.target.value)} placeholder="12" min={1} />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="maxParticipants">Max Participants (optional)</Label>
            <Input id="maxParticipants" type="number" value={maxParticipants} onChange={(e) => setMaxParticipants(e.target.value)} placeholder="Unlimited" min={1} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={submitting}>Cancel</Button>
          <Button className="bg-green-500 hover:bg-green-600" onClick={handleCreate} disabled={submitting || !name.trim() || !startDate || !durationWeeks}>
            {submitting ? "Creating…" : "Create"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
