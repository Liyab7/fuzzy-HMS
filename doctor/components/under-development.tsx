"use client"

import { Construction } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function UnderDevelopment({ title }: { title: string }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] p-8 text-center space-y-6">
      <div className="w-20 h-20 rounded-3xl bg-blue-50 flex items-center justify-center text-blue-500">
        <Construction className="w-10 h-10" />
      </div>
      <div className="space-y-2">
        <h1 className="text-2xl font-black text-gray-900 tracking-tight">{title} Module</h1>
        <p className="text-[14px] text-gray-500 font-medium max-w-md mx-auto">
          We're currently building this module to bring you a premium experience. Check back soon for updates!
        </p>
      </div>
      <Link href="/">
        <Button className="bg-[#3B82F6] hover:bg-blue-600 text-white font-bold h-11 px-8 rounded-xl shadow-lg shadow-blue-100 transition-all">
          Return to Dashboard
        </Button>
      </Link>
    </div>
  )
}
