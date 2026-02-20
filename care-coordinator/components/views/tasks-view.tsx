"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Pencil, Trash2 } from "lucide-react"
import { api } from "@/lib/api"

interface TaskRow {
  _id?: string
  title?: string
  description?: string
  status?: string
  priority?: string
  dueDate?: string
  assignedTo?: { firstName?: string; lastName?: string }
}

interface TasksViewProps {
  onCreateTask: () => void
  refreshKey?: number
}

export function TasksView({ onCreateTask, refreshKey }: TasksViewProps) {
  const [tasks, setTasks] = React.useState<TaskRow[]>([])

  React.useEffect(() => {
    api.get<{ tasks?: TaskRow[] }>("/tasks?limit=50")
      .then((r) => setTasks(Array.isArray(r.data?.tasks) ? r.data.tasks : []))
      .catch(() => setTasks([]))
  }, [refreshKey])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900">Tasks</h2>
        <Button onClick={onCreateTask} className="bg-primary hover:bg-primary/90 text-primary-foreground font-medium rounded-lg px-6">
          Add Task
        </Button>
      </div>

      <div className="space-y-4">
        {tasks.length === 0 && <p className="text-sm text-gray-500">No tasks yet</p>}
        {tasks.map((task) => {
          const assignee = task.assignedTo ? [task.assignedTo.firstName, task.assignedTo.lastName].filter(Boolean).join(" ") : "—"
          const deadline = task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "—"
          return (
            <div key={task._id} className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm flex items-start justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <h3 className="font-bold text-gray-900">{task.title || "—"}</h3>
                  <Badge variant="outline" className={`border-none ${task.status === "completed" ? "bg-green-100 text-green-600" : "bg-orange-100 text-orange-600"}`}>
                    {task.status || "pending"}
                  </Badge>
                </div>
                <div className="text-xs text-gray-500 font-medium space-y-1">
                  <p>Assigned to {assignee}</p>
                  <p>Deadline: {deadline}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-blue-500 hover:bg-blue-50">
                  <Pencil className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-red-500 hover:bg-red-50">
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
