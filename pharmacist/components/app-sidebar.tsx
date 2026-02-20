"use client"

import * as React from "react"
import Link from "next/link"
import { getMe, logout } from "@/lib/api"
import { usePathname, useRouter } from "next/navigation"
import {
  LayoutDashboard,
  Users,
  Pill,
  ClipboardList,
  History,
  Settings,
  Package,
  LogOut,
  Microscope,
} from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/" },
  { icon: Pill, label: "Prescriptions", href: "/prescriptions" },
  { icon: Package, label: "Inventory", href: "/inventory" },
  { icon: Users, label: "Patients", href: "/patients" },
  { icon: ClipboardList, label: "Dispensing Log", href: "/dispensing" },
  { icon: Microscope, label: "Lab Results", href: "/lab-results" },
  { icon: History, label: "Order History", href: "/history" },
  { icon: Settings, label: "Settings", href: "/settings" },
]

export function AppSidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const [me, setMe] = React.useState<{ firstName?: string; lastName?: string; role?: string } | null>(null)
  React.useEffect(() => { getMe().then(setMe) }, [])

  const handleLogout = async () => { await logout(); router.push("/login") }

  const displayName = me ? (me.role === "PHARMACIST" ? [me.firstName, me.lastName].filter(Boolean).join(" ") : [me.firstName, me.lastName].filter(Boolean).join(" ")) : "User"
  const initials = me ? [me.firstName?.[0], me.lastName?.[0]].filter(Boolean).join("").slice(0, 2).toUpperCase() : "—"
  const avatarSeed = me ? [me.firstName, me.lastName].filter(Boolean).join("") : "User"

  return (
    <Sidebar className="border-r border-border">
      <SidebarHeader className="p-6">
        <div className="flex items-center gap-3">
          <div className="bg-primary/10 p-2 rounded-xl">
            <Pill className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight text-primary">Pharmacist Portal</h1>
            <p className="text-sm text-muted-foreground font-medium uppercase tracking-wider">Premier Care</p>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent className="px-4 py-2">
        <SidebarMenu>
          {navItems.map((item) => {
            const isActive = pathname === item.href
            return (
              <SidebarMenuItem key={item.label} className="mb-1">
                <SidebarMenuButton
                  asChild
                  className={`flex items-center gap-3 py-6 px-4 rounded-xl transition-all duration-200 ${
                    isActive
                      ? "bg-primary text-primary-foreground hover:bg-primary/90"
                      : "text-muted-foreground hover:bg-primary/5 hover:text-primary"
                  }`}
                >
                  <Link href={item.href}>
                    <item.icon className="w-5 h-5" />
                    <span className="font-semibold">{item.label}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            )
          })}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter className="p-4 border-t border-border bg-muted/30">
        <div className="flex items-center gap-3 bg-white/80 p-3 rounded-2xl shadow-none border border-border/60 transition-all hover:bg-white hover:border-primary/20">
          <Avatar className="h-10 w-10 ring-2 ring-primary/10">
            <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${avatarSeed}`} alt={displayName} />
            <AvatarFallback>{initials || "—"}</AvatarFallback>
          </Avatar>
          <div className="flex-1 overflow-hidden">
            <p className="text-sm font-bold text-foreground truncate">{displayName || "User"}</p>
            <p className="text-[10px] text-muted-foreground font-medium">{me?.role?.replace(/_/g, " ") || "Pharmacist"}</p>
          </div>
          <button type="button" onClick={handleLogout} className="text-muted-foreground hover:text-destructive transition-colors p-1.5 hover:bg-destructive/5 rounded-lg" aria-label="Log out">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}
