"use client"

import * as React from "react"
import { api } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ChevronLeft, Trash2 } from "lucide-react"
import { cn } from "@/lib/utils"

interface UserDetailsViewProps {
  user: {
    _id?: string
    name?: string
    firstName?: string
    lastName?: string
    email?: string
    hospital?: string | { name?: string }
    role?: string
    status?: string
    lastActive?: string
    phone?: string
    createdAt?: string
    lastLogin?: string
  }
  onBack: () => void
}

export function UserDetailsView({ user: initialUser, onBack }: UserDetailsViewProps) {
  const [user, setUser] = React.useState(initialUser)
  React.useEffect(() => {
    if (initialUser._id) {
      api.get<typeof initialUser>(`/users/${initialUser._id}`)
        .then((r) => setUser(r.data || initialUser))
        .catch(() => setUser(initialUser))
    } else {
      setUser(initialUser)
    }
  }, [initialUser._id])

  const userDisplay = {
    name: user.name || [user.firstName, user.lastName].filter(Boolean).join(" ") || "—",
    email: user.email || "—",
    hospital: typeof user.hospital === "object" && user.hospital?.name ? user.hospital.name : (user.hospital as string) || "—",
    role: user.role?.replace(/_/g, " ") || "—",
    phone: user.phone || "—",
    dateAdded: user.createdAt ? new Date(user.createdAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }) : "—",
    lastLogin: user.lastLogin ? new Date(user.lastLogin).toLocaleString("en-US", { month: "long", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" }) : "—",
  }
  const [activeTab, setActiveTab] = React.useState<"Overview" | "Activity Log">("Overview")

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button 
          onClick={onBack}
          className="w-10 h-10 rounded-full border border-gray-100 flex items-center justify-center hover:bg-gray-50 transition-all"
        >
          <ChevronLeft className="w-5 h-5 text-gray-600" />
        </button>
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-blue-500 shadow-sm" />
          <div className="flex flex-col">
            <h2 className="text-[17px] font-bold text-gray-900">{userDisplay.name}</h2>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold text-green-500 uppercase px-2 py-0.5 rounded-md bg-green-50 border border-green-100">Active</span>
              <span className="text-[11px] text-gray-400 font-medium tracking-tight">Last active {user.lastActive || userDisplay.lastLogin}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-8 border-b border-gray-100">
        {["Overview", "Activity Log"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab as any)}
            className={cn(
              "pb-3 text-[13px] font-bold transition-all relative",
              activeTab === tab
                ? "text-primary border-b-2 border-primary"
                : "text-gray-400 hover:text-gray-600"
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="pt-2">
        {activeTab === "Overview" ? (
          <OverviewTab user={userDisplay} />
        ) : (
          <ActivityLogTab />
        )}
      </div>

      {/* Footer Actions */}
      <div className="flex items-center justify-between pt-10 border-t border-gray-100">
        <button className="flex items-center gap-2 text-red-500 text-[13px] font-bold hover:text-red-600 transition-colors">
          <Trash2 className="w-4 h-4" />
          Delete Admin
        </button>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="rounded-md border-gray-100 text-gray-500 font-bold h-10 px-6 text-[13px]">
            Reset password
          </Button>
          <Button className="rounded-md bg-blue-500 hover:bg-blue-600 text-white font-bold h-10 px-8 text-[13px]">
            Edit Admin
          </Button>
        </div>
      </div>
    </div>
  )
}

function OverviewTab({ user }: { user: { email?: string; phone?: string; hospital?: string; role?: string; dateAdded?: string; lastLogin?: string } }) {
  return (
    <Card className="border border-gray-100 shadow-none rounded-lg bg-gray-50/30">
      <CardContent className="p-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-10 gap-x-20">
        <DetailSection label="Contact Information" items={[
          { label: "Email Address", value: user.email || "—" },
          { label: "Phone Number", value: user.phone || "—" }
        ]} />
        
        <DetailSection label="Role & Assignment" items={[
          { label: "Hospital", value: user.hospital || "—" },
          { label: "Role", value: user.role || "—" }
        ]} />

        <DetailSection label="Account Information" items={[
          { label: "Date Added", value: user.dateAdded || "—" },
          { label: "Last Login", value: user.lastLogin || "—" }
        ]} />
      </CardContent>
    </Card>
  )
}

function ActivityLogTab() {
  return (
    <div className="space-y-4">
      <h3 className="text-[14px] font-bold text-gray-800">Recent Activity</h3>
      <p className="text-[12px] text-gray-400 font-medium">Track all actions performed by this admin</p>
      
      <div className="space-y-3 pt-4">
        <ActivityItem title="Added new department admin" time="4 hours ago" />
        <ActivityItem title="Logged in to system" time="6 hours ago" />
      </div>
    </div>
  )
}

function DetailSection({ label, items }: { label: string, items: { label: string, value: string }[] }) {
  return (
    <div className="space-y-6">
      <h3 className="text-[13px] font-bold text-gray-800">{label}</h3>
      <div className="space-y-5">
        {items.map((item, i) => (
          <div key={i} className="flex flex-col gap-1">
            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-tight">{item.label}</span>
            <span className="text-[13px] font-bold text-gray-700">{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function ActivityItem({ title, time }: { title: string, time: string }) {
  return (
    <div className="p-5 bg-white border border-gray-50 rounded-lg shadow-sm">
      <div className="flex flex-col gap-1">
        <span className="text-[13px] font-bold text-gray-800">{title}</span>
        <span className="text-[11px] text-gray-400 font-medium">{time}</span>
      </div>
    </div>
  )
}
