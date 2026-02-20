"use client"

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Topbar } from "@/components/topbar"
import { DashboardStats } from "@/components/dashboard-stats"
import { TodaySchedule, PatientQueue, Requests, RecentUpdates } from "@/components/dashboard-sections"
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
    <div className="flex flex-col min-h-screen">
      <Topbar />
      
      <div className="p-8 space-y-10 max-w-[1200px] mx-auto">
        {/* Stats Grid */}
        <DashboardStats />

        {/* Today's Schedule */}
        <TodaySchedule />

        {/* Patient Queue */}
        <PatientQueue />

        {/* Requests */}
        <Requests />

        {/* Recent Updates */}
        <RecentUpdates />
      </div>
    </div>
  )
}
