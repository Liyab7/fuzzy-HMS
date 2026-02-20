"use client"

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Topbar } from "@/components/topbar"
import { LabDashboardStats } from "@/components/lab-dashboard-stats"
import { LabSections } from "@/components/lab-sections"
import { checkAuth } from "@/lib/api"

export default function DashboardPage() {
  const router = useRouter()
  const [isAuth, setIsAuth] = useState(false)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    checkAuth().then((ok) => {
      setChecking(false)
      if (!ok) router.push("/login")
      else setIsAuth(true)
    })
  }, [router])

  if (checking || !isAuth) return null

  return (
    <div className="flex flex-col min-h-screen bg-[#f8f9fa]">
      <Topbar />
      
      <div className="p-8 space-y-8 max-w-[1600px] mx-auto w-full">
        {/* Stats Grid */}
        <LabDashboardStats />

        {/* Sections */}
        <LabSections />
      </div>
    </div>
  )
}
