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
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  updateNotificationPreferences,
  logout,
  type NotificationItem,
} from "@/lib/api"

export function Topbar() {
  const router = useRouter()
  const [notifications, setNotifications] = React.useState<NotificationItem[]>([])
  const [notificationsOpen, setNotificationsOpen] = React.useState(false)
  const [settingsOpen, setSettingsOpen] = React.useState(false)
  const [prefsSaved, setPrefsSaved] = React.useState(false)

  React.useEffect(() => {
    if (notificationsOpen) {
      getNotifications()
        .then(setNotifications)
        .catch(() => setNotifications([]))
    }
  }, [notificationsOpen])

  const unreadCount = notifications.filter((n) => !n.read).length

  const handleMarkAllRead = async () => {
    try {
      await markAllNotificationsRead()
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
    } catch {
      // ignore
    }
  }

  const handleMarkOneRead = async (id: string) => {
    try {
      await markNotificationRead(id)
      setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, read: true } : n)))
    } catch {
      // ignore
    }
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
    } catch {
      // ignore
    }
  }

  return (
    <div className="flex items-center justify-between px-8 py-6 bg-background/50 backdrop-blur-sm sticky top-0 z-10 border-b border-border/40">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Care Coordinator</h1>
        <p className="text-sm text-muted-foreground font-medium">Manage care coordination operations from one place</p>
      </div>

      <div className="flex items-center gap-6">
        <div className="relative w-96">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search patients, Doctors, etc"
            className="pl-11 bg-muted/20 border border-border/40 rounded-2xl h-11 shadow-none focus-visible:ring-1 focus-visible:ring-primary/20 transition-all font-medium"
          />
        </div>

        <div className="flex items-center gap-3">
          <DropdownMenu open={notificationsOpen} onOpenChange={setNotificationsOpen}>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="w-11 h-11 rounded-2xl bg-white shadow-none border border-border/50 hover:bg-primary/5 hover:text-primary transition-all relative"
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
              <DropdownMenuLabel className="px-4 py-3 border-b border-border/40 font-semibold">
                Notifications
              </DropdownMenuLabel>
              {notifications.length === 0 ? (
                <p className="px-4 py-6 text-sm text-muted-foreground text-center">No notifications yet.</p>
              ) : (
                <>
                  {unreadCount > 0 && (
                    <DropdownMenuItem
                      className="rounded-none border-b border-border/40 gap-2 text-primary font-medium"
                      onSelect={(e) => e.preventDefault()}
                    >
                      <Button
                        variant="ghost"
                        size="sm"
                        className="w-full justify-start gap-2 h-8"
                        onClick={handleMarkAllRead}
                      >
                        <CheckCheck className="w-4 h-4" />
                        Mark all as read
                      </Button>
                    </DropdownMenuItem>
                  )}
                  <div className="max-h-64 overflow-y-auto">
                    {notifications.map((n) => (
                      <DropdownMenuItem
                        key={n._id}
                        className="flex flex-col items-stretch gap-0.5 py-3 px-4 rounded-none border-b border-border/20 last:border-0 cursor-default"
                        onSelect={(e) => e.preventDefault()}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-medium">{n.title || "Notification"}</p>
                          {!n.read && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-6 px-2 text-xs shrink-0"
                              onClick={() => handleMarkOneRead(n._id)}
                            >
                              Mark read
                            </Button>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground line-clamp-2">{n.body ?? n.message ?? ""}</p>
                        <p className="text-[10px] text-muted-foreground mt-1">
                          {n.createdAt
                            ? formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })
                            : ""}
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
              <Button
                variant="ghost"
                size="icon"
                className="w-11 h-11 rounded-2xl bg-white shadow-none border border-border/50 hover:bg-primary/5 hover:text-primary transition-all"
                aria-label="Settings"
              >
                <Settings className="w-5 h-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 rounded-xl border-border/40">
              <DropdownMenuLabel className="font-semibold">Settings</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onSelect={(e) => {
                  e.preventDefault()
                  handleNotificationPreferences()
                }}
              >
                {prefsSaved ? "Saved!" : "Notification preferences"}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant="destructive"
                className="gap-2 text-destructive focus:text-destructive"
                onSelect={(e) => {
                  e.preventDefault()
                  handleLogout()
                }}
              >
                <LogOut className="w-4 h-4" />
                Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  )
}
