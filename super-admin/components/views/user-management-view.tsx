"use client"

import * as React from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search, ChevronDown, Trash2 } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { api } from "@/lib/api"

interface UserRow {
  _id?: string
  firstName?: string
  lastName?: string
  email?: string
  role?: string
  isActive?: boolean
  hospital?: { name?: string }
  lastLogin?: string
}

interface UserManagementViewProps {
  onAddAdmin: () => void
  onViewDetails: (user: any) => void
}

export function UserManagementView({ onAddAdmin, onViewDetails }: UserManagementViewProps) {
  const [users, setUsers] = React.useState<UserRow[]>([])
  const [search, setSearch] = React.useState("")

  const fetchUsers = React.useCallback(() => {
    const params = new URLSearchParams()
    if (search) params.set("search", search)
    params.set("limit", "50")
    api.get<{ users?: UserRow[] }>(`/users?${params}`)
      .then((r) => setUsers(Array.isArray(r.data?.users) ? r.data.users : []))
      .catch(() => setUsers([]))
  }, [search])

  React.useEffect(() => { fetchUsers() }, [fetchUsers])
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-[17px] font-bold text-gray-900">System-wide User Management</h2>
        <Button 
          onClick={onAddAdmin}
          className="bg-[#3B82F6] hover:bg-blue-600 text-white font-bold rounded-md h-10 px-6 text-[13px]"
        >
          Add Admin
        </Button>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input 
            placeholder="Search user" 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && fetchUsers()}
            className="pl-10 bg-gray-50/50 border-gray-100 rounded-md h-10 text-[13px]"
          />
        </div>
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="bg-white border-gray-100 rounded-md h-10 px-4 flex items-center gap-2 text-[13px] font-medium text-gray-500">
              All Facilities
              <ChevronDown className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="rounded-md border-gray-100 bg-white">
            <DropdownMenuItem className="text-[13px]">Premier Care Central</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="bg-white border-gray-100 rounded-md h-10 px-4 flex items-center gap-2 text-[13px] font-medium text-gray-500">
              All Role
              <ChevronDown className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="rounded-md border-gray-100 bg-white">
            <DropdownMenuItem className="text-[13px]">Hospital Admin</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <Card className="border border-gray-100 shadow-sm rounded-lg overflow-hidden">
        <CardContent className="p-0">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-100">
                <th className="py-3 px-6 text-[11px] font-bold text-gray-500 uppercase tracking-wider">Users</th>
                <th className="py-3 px-6 text-[11px] font-bold text-gray-500 uppercase tracking-wider">Hospital</th>
                <th className="py-3 px-6 text-[11px] font-bold text-gray-500 uppercase tracking-wider">Role</th>
                <th className="py-3 px-6 text-[11px] font-bold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="py-3 px-6 text-[11px] font-bold text-gray-500 uppercase tracking-wider">Last Active</th>
                <th className="py-3 px-6 text-[11px] font-bold text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {users.length === 0 && (
                <tr><td colSpan={6} className="py-12 text-center text-gray-500">No users found</td></tr>
              )}
              {users.map((user) => {
                const name = [user.firstName, user.lastName].filter(Boolean).join(" ") || "—"
                return (
                  <tr key={user._id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="py-4 px-6">
                      <div className="flex flex-col">
                        <span className="text-[13px] font-bold text-gray-700">{name}</span>
                        <span className="text-[11px] text-gray-400 font-medium">{user.email || "—"}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-[13px] text-gray-500">{user.hospital?.name || "—"}</td>
                    <td className="py-4 px-6">
                      <div className="px-3 py-1 rounded-md bg-purple-50 border border-purple-100 w-fit">
                        <span className="text-[10px] font-bold text-purple-400">{user.role || "—"}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="px-3 py-1 rounded-md bg-green-50 border border-green-100 w-fit">
                        <span className="text-[10px] font-bold text-green-500">{user.isActive !== false ? "Active" : "Inactive"}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-[13px] text-gray-500">—</td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-4">
                        <button 
                          onClick={() => onViewDetails(user)}
                          className="text-[12px] font-bold text-blue-500 hover:underline"
                        >
                          View Details
                        </button>
                        <button className="text-red-400 hover:text-red-500">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  )
}
