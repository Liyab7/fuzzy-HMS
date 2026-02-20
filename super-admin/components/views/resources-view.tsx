"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Download, Pencil, Trash2, FileText } from "lucide-react"
import { api } from "@/lib/api"

interface ResourceRow {
  _id?: string
  title?: string
  description?: string
  type?: string
  url?: string
  program?: { name?: string }
}

interface ResourcesViewProps {
  onUploadResource: () => void
  refreshKey?: number
}

export function ResourcesView({ onUploadResource, refreshKey }: ResourcesViewProps) {
  const [resources, setResources] = React.useState<ResourceRow[]>([])

  React.useEffect(() => {
    api.get<ResourceRow[]>("/wellness/resources").then((r) => setResources(Array.isArray(r.data) ? r.data : [])).catch(() => setResources([]))
  }, [refreshKey])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900">Program Resources</h2>
        <Button onClick={onUploadResource} className="bg-primary hover:bg-primary/90 text-primary-foreground font-medium rounded-lg px-6">
          Upload Resource
        </Button>
      </div>

      <div className="space-y-4">
        {resources.length === 0 && <p className="text-sm text-gray-500">No resources yet</p>}
        {resources.map((resource) => (
          <div key={resource._id} className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm flex items-start justify-between">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-lg bg-red-50 flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5 text-red-500" />
              </div>
              <div className="space-y-1">
                <h3 className="font-bold text-gray-900">{resource.title || "—"}</h3>
                <p className="text-xs text-gray-500 font-medium">{resource.type || "Document"}</p>
                <p className="text-xs text-gray-400">Program: {resource.program?.name || "—"}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {resource.url && (
                <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-gray-900 hover:bg-gray-50" onClick={() => window.open(resource.url, "_blank")}>
                  <Download className="w-4 h-4" />
                </Button>
              )}
              <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-blue-500 hover:bg-blue-50">
                <Pencil className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-red-500 hover:bg-red-50">
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
