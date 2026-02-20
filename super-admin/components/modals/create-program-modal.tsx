"use client"

import * as React from "react"
import { Calendar, Check, ChevronsUpDown } from "lucide-react"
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
import { Checkbox } from "@/components/ui/checkbox"

interface CreateProgramModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CreateProgramModal({ open, onOpenChange }: CreateProgramModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Program</DialogTitle>
        </DialogHeader>
        <div className="grid gap-6 py-4">
          <div className="grid gap-2">
            <Label htmlFor="name">Program Name *</Label>
            <Input id="name" placeholder="e.g Weight Management Program" />
          </div>
          
          <div className="grid gap-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" placeholder="Program overview" />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="duration">Duration (weeks) *</Label>
            <Input id="duration" type="number" placeholder="10" />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="points">Total Points *</Label>
            <Input id="points" type="number" placeholder="200" />
          </div>

          <div className="grid gap-2">
            <Label>Commitment *</Label>
            <div className="grid grid-cols-3 gap-4">
              <SelectionCard title="Daily" subtitle="Every day" />
              <SelectionCard title="Weekly" subtitle="3-4 times/week" />
              <SelectionCard title="Flexible" subtitle="At your pace" />
            </div>
          </div>

          <div className="grid gap-2">
            <Label>Preferred check-in *</Label>
            <div className="grid grid-cols-3 gap-4">
              <SelectionCard title="Mornings" subtitle="7:00am - 9:00am" />
              <SelectionCard title="Afternoon" subtitle="12:00pm - 2:00pm" />
              <SelectionCard title="Evening" subtitle="6:00pm - 9:00pm" />
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="category">Category *</Label>
            <Select>
              <SelectTrigger>
                <SelectValue placeholder="Select Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="weight-loss">Weight Loss</SelectItem>
                <SelectItem value="fitness">Fitness</SelectItem>
                <SelectItem value="mental-health">Mental Health</SelectItem>
                <SelectItem value="chronic-care">Chronic Care</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button className="bg-green-500 hover:bg-green-600">Create</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function SelectionCard({ title, subtitle }: { title: string; subtitle: string }) {
  const [selected, setSelected] = React.useState(false)
  return (
    <div 
      className={`border rounded-xl p-3 cursor-pointer transition-all ${selected ? 'border-primary bg-primary/5 ring-1 ring-primary' : 'border-input hover:bg-accent'}`}
      onClick={() => setSelected(!selected)}
    >
      <div className="flex items-start gap-2">
        <Checkbox checked={selected} className="mt-1" />
        <div>
          <p className="text-sm font-medium leading-none">{title}</p>
          <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>
        </div>
      </div>
    </div>
  )
}
