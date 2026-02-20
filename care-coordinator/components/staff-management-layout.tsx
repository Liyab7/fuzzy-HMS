"use client"

import * as React from "react"
import { ArrowLeft, Search, Bell, Settings, ChevronDown } from "lucide-react"
import Link from "next/link"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Card, CardContent } from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

import { RegisterStaffModal } from "@/components/register-staff-modal"

export interface StaffMember {
  name: string
  specialization: string
  license: string
  schedule: string
  status: string
}

interface StaffManagementProps {
  title: string
  addButtonLabel: string
  staffData: StaffMember[]
  categoryName: string
  isLoading?: boolean
}

export function StaffManagementLayout({ title, addButtonLabel, staffData, categoryName, isLoading }: StaffManagementProps) {
  const [isModalOpen, setIsModalOpen] = React.useState(false)

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      {/* Top Header */}
      <div className="flex items-center justify-between px-8 py-6 bg-background/50 backdrop-blur-sm sticky top-0 z-10 border-b border-border/40">
        <div className="flex items-center gap-4">
          <Link href="/staff">
            <Button variant="ghost" size="icon" className="w-10 h-10 rounded-xl hover:bg-primary/5">
              <ArrowLeft className="w-6 h-6" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Care Coordinator</h1>
            <p className="text-sm text-muted-foreground font-medium">Manage care coordination operations from one place</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="w-11 h-11 rounded-2xl bg-white shadow-none border border-border/50 hover:bg-primary/5 hover:text-primary transition-all">
            <Bell className="w-5 h-5" />
          </Button>
          <Button variant="ghost" size="icon" className="w-11 h-11 rounded-2xl bg-white shadow-none border border-border/50 hover:bg-primary/5 hover:text-primary transition-all">
            <Settings className="w-5 h-5" />
          </Button>
        </div>
      </div>

      <div className="p-8 space-y-6">
        {/* Page Title and Main Action */}
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">{title}</h2>
          <Button 
            onClick={() => setIsModalOpen(true)}
            className="bg-primary text-primary-foreground hover:bg-primary/90 font-bold px-6 py-2 rounded-xl text-sm"
          >
            {addButtonLabel}
          </Button>
        </div>

        {/* Search and Filter */}
        <div className="flex items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search name, license, etc" 
              className="pl-11 bg-white border border-border shadow-none rounded-xl h-12 focus-visible:ring-1 focus-visible:ring-primary/20 transition-all font-medium"
            />
          </div>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="bg-white border border-border shadow-none rounded-xl h-12 px-6 flex items-center gap-3 font-bold text-muted-foreground hover:bg-muted/30">
                All Status
                <ChevronDown className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="rounded-xl p-1 border border-border/40 shadow-none bg-white">
              <DropdownMenuItem className="rounded-lg font-bold text-sm uppercase tracking-wider">Online</DropdownMenuItem>
              <DropdownMenuItem className="rounded-lg font-bold text-sm uppercase tracking-wider">Offline</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Table Card */}
        <Card className="border border-border/40 shadow-none rounded-xl overflow-hidden bg-white">
          <CardContent className="p-0">
            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow className="hover:bg-transparent border-none">
                  <TableHead className="py-4 px-6 font-bold text-sm uppercase tracking-wider text-foreground">Name</TableHead>
                  <TableHead className="py-4 px-6 font-bold text-sm uppercase tracking-wider text-foreground">Specialization</TableHead>
                  <TableHead className="py-4 px-6 font-bold text-sm uppercase tracking-wider text-foreground">License</TableHead>
                  <TableHead className="py-4 px-6 font-bold text-sm uppercase tracking-wider text-foreground">Schedule</TableHead>
                  <TableHead className="py-4 px-6 font-bold text-sm uppercase tracking-wider text-foreground text-center">Status</TableHead>
                  <TableHead className="py-4 px-6 font-bold text-sm uppercase tracking-wider text-foreground">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading && (
                  <TableRow>
                    <TableCell colSpan={6} className="py-12 text-center text-muted-foreground">Loading...</TableCell>
                  </TableRow>
                )}
                {!isLoading && staffData.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="py-12 text-center text-muted-foreground">No staff found</TableCell>
                  </TableRow>
                )}
                {!isLoading && staffData.map((member, i) => (
                  <TableRow key={i} className="hover:bg-primary/[0.02] border-border/50 transition-colors">
                    <TableCell className="py-6 px-6 font-bold text-sm text-foreground">{member.name}</TableCell>
                    <TableCell className="py-6 px-6 font-medium text-sm text-muted-foreground">{member.specialization}</TableCell>
                    <TableCell className="py-6 px-6 font-medium text-sm text-muted-foreground uppercase">{member.license}</TableCell>
                    <TableCell className="py-6 px-6 font-medium text-sm text-muted-foreground whitespace-pre-line leading-relaxed">
                      {member.schedule}
                    </TableCell>
                    <TableCell className="py-6 px-6 text-center">
                      <Badge className="bg-green-100 text-green-600 border-none shadow-none font-bold text-[10px] uppercase tracking-wider px-3 py-1 rounded-lg">
                        {member.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-6 px-6">
                      <div className="flex items-center gap-3">
                        <button className="text-blue-500 hover:text-blue-600 font-bold text-sm transition-colors">View</button>
                        <button className="text-blue-500 hover:text-blue-600 font-bold text-sm transition-colors">Edit</button>
                        <button className="text-muted-foreground hover:text-foreground font-bold text-sm transition-colors">Schedule</button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <RegisterStaffModal 
        isOpen={isModalOpen} 
        onOpenChange={setIsModalOpen} 
        defaultType={categoryName as any} 
      />
    </div>
  )
}
