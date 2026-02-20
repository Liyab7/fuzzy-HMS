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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { api, getMe } from "@/lib/api"

interface AddTaskModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreated?: () => void
}

interface UserRow { _id?: string; firstName?: string; lastName?: string }

export function AddTaskModal({ open, onOpenChange, onCreated }: AddTaskModalProps) {
  const [title, setTitle] = React.useState("")
  const [description, setDescription] = React.useState("")
  const [assignedTo, setAssignedTo] = React.useState("")
  const [dueDate, setDueDate] = React.useState("")
  const [priority, setPriority] = React.useState("medium")
  const [users, setUsers] = React.useState<UserRow[]>([])
  const [submitting, setSubmitting] = React.useState(false)

  React.useEffect(() => {
    if (open) {
      api.get<{ users?: UserRow[] }>("/users?limit=100").then((r) => setUsers(Array.isArray(r.data?.users) ? r.data.users : [])).catch(() => setUsers([]))
      getMe().then((me) => { if (me?._id) setAssignedTo(me._id) })
    }
  }, [open])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !assignedTo) return
    setSubmitting(true)
    try {
      await api.post("/tasks", {
        title: title.trim(),
        description: description.trim() || undefined,
        assignedTo,
        dueDate: dueDate ? new Date(dueDate).toISOString() : undefined,
        priority,
      })
      setTitle("")
      setDescription("")
      setDueDate("")
      onOpenChange(false)
      onCreated?.()
    } catch {} finally { setSubmitting(false) }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Add New Task</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="grid gap-6 py-4">
          <div className="grid gap-2">
            <Label htmlFor="task-name">Task Name *</Label>
            <Input id="task-name" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g flu vaccination" required />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="task details" />
          </div>
          <div className="grid gap-2">
            <Label>Assign To *</Label>
            <Select value={assignedTo} onValueChange={setAssignedTo} required>
              <SelectTrigger><SelectValue placeholder="Select assignee" /></SelectTrigger>
              <SelectContent>
                {users.map((u) => (
                  <SelectItem key={u._id} value={u._id!}>{[u.firstName, u.lastName].filter(Boolean).join(" ")}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="priority">Priority</Label>
            <Select value={priority} onValueChange={setPriority}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="high">High</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="deadline">Due Date</Label>
            <Input id="deadline" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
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
