"use client"

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Topbar } from "@/components/topbar"
import { DashboardStats } from "@/components/dashboard-stats"
import { RecentAppointments } from "@/components/recent-appointments"
import { PendingClaims } from "@/components/pending-claims"
import { DepartmentStatus } from "@/components/department-status"
import { Button } from "@/components/ui/button"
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
      
      <div className="p-8 space-y-8">
        {/* Filter Toggle */}
        <div className="flex items-center gap-2 bg-white/50 p-1 w-fit rounded-2xl shadow-none border border-border/40">
          <Button variant="ghost" className="rounded-xl px-6 py-2 bg-primary text-primary-foreground shadow-none hover:bg-primary/90 hover:text-primary-foreground font-bold text-sm uppercase tracking-wider">
            Today
          </Button>
          <Button variant="ghost" className="rounded-xl px-6 py-2 text-muted-foreground hover:bg-primary/5 hover:text-primary transition-all font-bold text-sm uppercase tracking-wider">
            Week
          </Button>
          <Button variant="ghost" className="rounded-xl px-6 py-2 text-muted-foreground hover:bg-primary/5 hover:text-primary transition-all font-bold text-sm uppercase tracking-wider">
            Month
          </Button>
        </div>

        {/* Stats Grid */}
        <DashboardStats />

        <div className="space-y-8">
          <RecentAppointments />
          <PendingClaims />
          <DepartmentStatus />
        </div>
      </div>
    </div>
  )
}
