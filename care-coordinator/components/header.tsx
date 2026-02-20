"use client"

import { Bell, Heart } from "lucide-react" 
import { Button } from "@/components/ui/button"
import Image from "next/image"
import Link from "next/link"

export function Header() {
  return (
    <div className="flex items-center justify-between px-8 py-4 bg-white border-b border-gray-100">
      <div className="flex items-center gap-3">
        <div className="relative w-16 h-12">
             <Image src="/images/dashboard-logo.png" alt="Logo" fill className="object-contain" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-primary">Care Coordinator Portal</h1>
          <p className="text-sm text-blue-500 font-medium">Wellness program Management</p>
        </div>
      </div>
      
      <div className="flex items-center gap-4">
        <Link href="/messages">
          <Button className="bg-primary hover:bg-primary/90 text-primary-foreground font-medium rounded-lg px-6">
            Messages
          </Button>
        </Link>
        <Button variant="ghost" size="icon" className="text-gray-600 hover:bg-gray-50">
          <Bell className="w-5 h-5" />
        </Button>
        <div className="w-10 h-10 rounded-full bg-blue-600"></div>
      </div>
    </div>
  )
}
