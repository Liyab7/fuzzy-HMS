"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Search, Bell, Settings, LogOut, CheckCheck } from "lucide-react"
import { formatDistanceToNow } from "date-fns"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  getMe,
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  updateNotificationPreferences,
  logout,
  type NotificationItem,
} from "@/lib/api"

export function Topbar() {
  const router = useRouter()
  const [me, setMe] = React.useState<{ firstName?: string; lastName?: string } | null>(null)
  const [notifications, setNotifications] = React.useState<NotificationItem[]>([])
  const [notificationsOpen, setNotificationsOpen] = React.useState(false)
  const [settingsOpen, setSettingsOpen] = React.useState(false)
  const [prefsSaved, setPrefsSaved] = React.useState(false)

  React.useEffect(() => {
    getMe().then((u) => setMe(u ? { firstName: u.firstName, lastName: u.lastName } : null))
  }, [])
  React.useEffect(() => {
    if (notificationsOpen) {
      getNotifications()
        .then(setNotifications)
        .catch(() => setNotifications([]))
    }
  }, [notificationsOpen])

  const displayName = me ? `Dr. ${[me.firstName, me.lastName].filter(Boolean).join(" ")}` : "Doctor"
  const unreadCount = notifications.filter((n) => !n.read).length

  const handleMarkAllRead = async () => {
    try {
      await markAllNotificationsRead()
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
    } catch {}
  }
  const handleMarkOneRead = async (id: string) => {
    try {
      await markNotificationRead(id)
      setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, read: true } : n)))
    } catch {}
  }
  const handleLogout = async () => {
    setSettingsOpen(false)
    await logout()
    router.push("/login")
  }
  const handleNotificationPreferences = async () => {
    try {
      await updateNotificationPreferences({})
      setPrefsSaved(true)
      setTimeout(() => setPrefsSaved(false), 2000)
    } catch {}
  }

  const now = new Date()
  const dateStr = now.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })
  const timeStr = now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })

  return (
    <div className="flex items-center justify-between px-8 py-6 bg-white border-b border-border/40 sticky top-0 z-10">
      <div>
        <h1 className="text-[20px] font-black text-gray-900">Welcome back, {displayName}</h1>
        <p className="text-[12px] text-gray-400 font-bold uppercase tracking-tight">{dateStr} • {timeStr}</p>
      </div>

      <div className="flex items-center gap-6">
        <div className="relative w-64">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Search patients..."
            className="pl-11 bg-[#F8FAFC] border-none rounded-xl h-10 shadow-none focus-visible:ring-1 focus-visible:ring-primary/20 transition-all font-medium text-[13px]"
          />
        </div>

        <div className="flex items-center gap-4">
          <DropdownMenu open={notificationsOpen} onOpenChange={setNotificationsOpen}>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="w-10 h-10 rounded-xl bg-[#F8FAFC] text-gray-500 hover:bg-gray-100 relative"
                aria-label="Notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80 rounded-xl p-0 border-border/40">
              <DropdownMenuLabel className="px-4 py-3 border-b border-border/40 font-semibold">Notifications</DropdownMenuLabel>
              {notifications.length === 0 ? (
                <p className="px-4 py-6 text-sm text-muted-foreground text-center">No notifications yet.</p>
              ) : (
                <>
                  {unreadCount > 0 && (
                    <DropdownMenuItem className="rounded-none border-b border-border/40" onSelect={(e) => e.preventDefault()}>
                      <Button variant="ghost" size="sm" className="w-full justify-start gap-2 h-8" onClick={handleMarkAllRead}>
                        <CheckCheck className="w-4 h-4" /> Mark all as read
                      </Button>
                    </DropdownMenuItem>
                  )}
                  <div className="max-h-64 overflow-y-auto">
                    {notifications.map((n) => (
                      <DropdownMenuItem key={n._id} className="flex flex-col items-stretch gap-0.5 py-3 px-4 rounded-none border-b border-border/20 last:border-0 cursor-default" onSelect={(e) => e.preventDefault()}>
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-medium">{n.title || "Notification"}</p>
                          {!n.read && (
                            <Button variant="ghost" size="sm" className="h-6 px-2 text-xs shrink-0" onClick={() => handleMarkOneRead(n._id)}>Mark read</Button>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground line-clamp-2">{n.body ?? n.message ?? ""}</p>
                        <p className="text-[10px] text-muted-foreground mt-1">
                          {n.createdAt ? formatDistanceToNow(new Date(n.createdAt), { addSuffix: true }) : ""}
                        </p>
                      </DropdownMenuItem>
                    ))}
                  </div>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu open={settingsOpen} onOpenChange={setSettingsOpen}>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="w-10 h-10 rounded-xl bg-[#F8FAFC] text-gray-500 hover:bg-gray-100" aria-label="Settings">
                <Settings className="w-5 h-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 rounded-xl border-border/40">
              <DropdownMenuLabel className="font-semibold">Settings</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={(e) => { e.preventDefault(); handleNotificationPreferences(); }}>
                {prefsSaved ? "Saved!" : "Notification preferences"}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" className="gap-2 text-destructive focus:text-destructive" onSelect={(e) => { e.preventDefault(); handleLogout(); }}>
                <LogOut className="w-4 h-4" /> Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  )
}
