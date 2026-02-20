"use client"

import * as React from "react"
import { X, Info } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ScrollArea } from "@/components/ui/scroll-area"

interface EditTestModalProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  test: any
}

export function EditTestModal({ isOpen, onOpenChange, test }: EditTestModalProps) {
  if (!test) return null

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className="max-w-2xl p-0 overflow-hidden border-none shadow-2xl rounded-2xl">
        <DialogHeader className="p-6 pb-2 border-b border-border/40">
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-xl font-black text-foreground">Edit Lab Test</DialogTitle>
              <p className="text-sm text-muted-foreground font-medium mt-1">Enter the details for the laboratory test</p>
            </div>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => onOpenChange(false)} 
              className="rounded-xl hover:bg-muted/50"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>
        </DialogHeader>

        <ScrollArea className="max-h-[70vh]">
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-wider px-1">Test Name *</Label>
                <Input defaultValue={test.name} placeholder="e.g. Complete Blood Count" className="bg-white border-border/60 rounded-xl h-10 text-sm font-bold shadow-none focus-visible:ring-1 focus-visible:ring-primary/20" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-wider px-1">Test Code *</Label>
                <Input defaultValue={test.id} placeholder="e.g. LAB-002" className="bg-white border-border/60 rounded-xl h-10 text-sm font-bold shadow-none focus-visible:ring-1 focus-visible:ring-primary/20" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-wider px-1">Category *</Label>
                <Select defaultValue={test.category.toLowerCase()}>
                  <SelectTrigger className="bg-white border-border/60 rounded-xl h-10 text-sm font-bold shadow-none">
                    <SelectValue placeholder="Select Category" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-border/40 shadow-xl">
                    <SelectItem value="hematology">Hematology</SelectItem>
                    <SelectItem value="biochemistry">Biochemistry</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-wider px-1">Status *</Label>
                <Select defaultValue={test.status.toLowerCase()}>
                  <SelectTrigger className="bg-white border-border/60 rounded-xl h-10 text-sm font-bold shadow-none">
                    <SelectValue placeholder="Available" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-border/40 shadow-xl">
                    <SelectItem value="available">Available</SelectItem>
                    <SelectItem value="unavailable">Unavailable</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-wider px-1">Price (GHS) *</Label>
                <Input defaultValue={test.price.replace("GHS ", "")} placeholder="0.00" className="bg-white border-border/60 rounded-xl h-10 text-sm font-bold shadow-none focus-visible:ring-1 focus-visible:ring-primary/20" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-wider px-1">Duration</Label>
                <Input defaultValue={test.duration} placeholder="e.g. 2-4 hours" className="bg-white border-border/60 rounded-xl h-10 text-sm font-bold shadow-none focus-visible:ring-1 focus-visible:ring-primary/20" />
              </div>
            </div>

            {/* Note box */}
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex items-start gap-3">
              <div className="bg-blue-100 p-1 rounded-lg mt-0.5">
                <Info className="w-3.5 h-3.5 text-blue-600" />
              </div>
              <p className="text-[10px] text-blue-900 font-bold leading-relaxed">
                <span className="block mb-1 font-black uppercase tracking-widest text-[8px] text-blue-600">Note:</span>
                Make sure to verify all test details before adding. This test will be immediately available in the system.
              </p>
            </div>
          </div>
        </ScrollArea>

        <div className="p-4 border-t border-border/40 bg-muted/5 flex items-center justify-end gap-3 rounded-b-2xl">
          <Button 
            variant="ghost" 
            onClick={() => onOpenChange(false)} 
            className="rounded-xl px-8 h-11 font-bold text-[10px] uppercase tracking-widest hover:bg-muted/50"
          >
            Cancel
          </Button>
          <Button 
            className="bg-green-600 hover:bg-green-700 text-white rounded-xl px-8 h-11 font-black text-[10px] uppercase tracking-widest shadow-none transition-all"
            onClick={() => onOpenChange(false)}
          >
            Update Test
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
