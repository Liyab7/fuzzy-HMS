"use client"

import { Heart } from "lucide-react" 
import Image from "next/image" 

export function Header() {
  return (
    <div className="flex items-center justify-between px-8 py-5 bg-white border-b border-gray-100">
      <div className="flex items-center gap-4">
        <div className="relative w-16 h-12">
          <Image src="/images/dashboard-logo.png" alt="Logo" fill className="object-contain" />
        </div>
        <div className="flex flex-col">
          <h1 className="text-[18px] font-bold text-[#22C55E] tracking-tight">Super Admin Portal</h1>
          <p className="text-[12px] text-blue-500 font-bold tracking-wide">Multi-Hospital System Management & Control</p>
        </div>
      </div>
      
      <div className="flex items-center">
        <div className="w-10 h-10 rounded-full bg-[#3B82F6] cursor-pointer shadow-sm"></div>
      </div>
    </div>
  )
}
