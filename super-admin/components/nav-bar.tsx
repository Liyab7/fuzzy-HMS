"use client"

import { cn } from "@/lib/utils"

interface NavBarProps {
  className?: string
  activeTab: string
  onTabChange: (tab: string) => void
}

export function NavBar({ className, activeTab, onTabChange }: NavBarProps) {
  const tabs = [
    { name: "Overview" },
    { name: "User Management" },
    { name: "Hospital Management" },
    { name: "Analytics" },
    { name: "Compliance & Security" },
  ]

  return (
    <div className={cn("border-b border-gray-100 bg-white px-8 h-[50px] flex items-center", className)}>
      <div className="flex items-center gap-10">
        {tabs.map((tab) => (
          <button
            key={tab.name}
            onClick={() => onTabChange(tab.name)}
            className={cn(
              "h-[50px] text-[12px] font-bold transition-all relative flex items-center",
              activeTab === tab.name
                ? "text-[#22C55E]"
                : "text-gray-400 hover:text-gray-600"
            )}
          >
            {tab.name}
            {activeTab === tab.name && (
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#22C55E] rounded-t-sm" />
            )}
          </button>
        ))}
      </div>
    </div>
  )
}
