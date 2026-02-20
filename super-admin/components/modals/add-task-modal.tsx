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

interface AddTaskModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function AddTaskModal({ open, onOpenChange }: AddTaskModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Add New Task</DialogTitle>
        </DialogHeader>
        <div className="grid gap-6 py-4">
          <div className="grid gap-2">
            <Label htmlFor="task-name">Task Name *</Label>
            <Input id="task-name" placeholder="e.g flu vaccination" />
          </div>
          
          <div className="grid gap-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" placeholder="task details" />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="points">Points Award</Label>
            <Input id="points" type="number" placeholder="10" />
          </div>

          <div className="grid gap-2">
            <Label>Assign Task *</Label>
            <div className="grid grid-cols-2 gap-4">
               <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Earn Points" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="earn-points">Earn Points</SelectItem>
                  <SelectItem value="mandatory">Mandatory</SelectItem>
                </SelectContent>
              </Select>
              
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Program" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="wellness">Wellness Program</SelectItem>
                  <SelectItem value="diabetes">Diabetes Care</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="availability">Availability *</Label>
            <Select>
              <SelectTrigger>
                <SelectValue placeholder="Select Availability" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="immediate">Immediate</SelectItem>
                <SelectItem value="scheduled">Scheduled</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
             <Label htmlFor="deadline">Deadline (days)</Label>
             <Input id="deadline" type="number" />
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
