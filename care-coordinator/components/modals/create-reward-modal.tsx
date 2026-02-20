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

interface CreateRewardModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreated?: () => void
}

export function CreateRewardModal({ open, onOpenChange, onCreated }: CreateRewardModalProps) {
  const [name, setName] = React.useState("")
  const [pointsRequired, setPointsRequired] = React.useState("")
  const [submitting, setSubmitting] = React.useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const pts = parseInt(pointsRequired, 10)
    if (!name.trim() || isNaN(pts) || pts < 0) return
    setSubmitting(true)
    try {
      await api.post("/wellness/rewards", { name: name.trim(), pointsRequired: pts })
      setName("")
      setPointsRequired("")
      onOpenChange(false)
      onCreated?.()
    } catch {} finally { setSubmitting(false) }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Create New Reward</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="grid gap-6 py-4">
          <div className="grid gap-2">
            <Label htmlFor="reward-name">Reward Name *</Label>
            <Input id="reward-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g Free Lab Test" required />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="points">Points Required *</Label>
            <Input id="points" type="number" min={0} value={pointsRequired} onChange={(e) => setPointsRequired(e.target.value)} placeholder="100" required />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={submitting} className="bg-green-500 hover:bg-green-600">{submitting ? "Creating…" : "Create"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
