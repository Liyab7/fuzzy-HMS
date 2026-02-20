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

interface CreateRewardModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CreateRewardModal({ open, onOpenChange }: CreateRewardModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Create New Reward</DialogTitle>
        </DialogHeader>
        <div className="grid gap-6 py-4">
          <div className="grid gap-2">
            <Label htmlFor="reward-name">Reward Name *</Label>
            <Input id="reward-name" placeholder="e.g Free Lab Test" />
          </div>
          
          <div className="grid gap-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" placeholder="Reward details" />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="points">Points Required</Label>
            <Input id="points" type="number" placeholder="1000000" />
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
