"use client"

import { cn } from "@/lib/utils"
import { useState } from "react"

interface NavBarProps {
  className?: string
  activeTab: string
  onTabChange: (tab: string) => void
}

export function NavBar({ className, activeTab, onTabChange }: NavBarProps) {
  const tabs = [
    { name: "Overview" },
    { name: "Programs" },
    { name: "Task & Points" },
    { name: "Rewards" },
    { name: "Resources" },
    { name: "Patient" },
  ]

  return (
    <div className={cn("border-b border-gray-100 bg-white px-8", className)}>
      <div className="flex items-center gap-8">
        {tabs.map((tab) => (
          <button
            key={tab.name}
            onClick={() => onTabChange(tab.name)}
            className={cn(
              "py-4 text-sm font-medium border-b-2 transition-colors",
              activeTab === tab.name
                ? "border-primary text-primary"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            )}
          >
            {tab.name}
          </button>
        ))}
      </div>
    </div>
  )
}
