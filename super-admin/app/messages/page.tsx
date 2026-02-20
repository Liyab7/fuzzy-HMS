"use client"

import * as React from "react"
import { Search, ChevronLeft, Paperclip, Send } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Header } from "@/components/header"
import { NavBar } from "@/components/nav-bar"
import { api, getMe } from "@/lib/api"

interface MessageRow {
  _id?: string
  sender?: { _id?: string; firstName?: string; lastName?: string }
  recipient?: { _id?: string; firstName?: string; lastName?: string }
  content?: string
  createdAt?: string
}

function fetchMessages() {
  return api.get<MessageRow[]>("/messages").then((r) => (Array.isArray(r.data) ? r.data : [])).catch(() => [])
}

export default function MessagesPage() {
  const [activeTab, setActiveTab] = React.useState("all")
  const [messages, setMessages] = React.useState<MessageRow[]>([])
  const [currentUserId, setCurrentUserId] = React.useState<string | null>(null)
  const [selectedRecipientId, setSelectedRecipientId] = React.useState<string | null>(null)
  const [composeContent, setComposeContent] = React.useState("")
  const [sending, setSending] = React.useState(false)

  const loadMessages = React.useCallback(() => {
    fetchMessages().then(setMessages)
  }, [])

  React.useEffect(() => {
    loadMessages()
    getMe().then((u) => setCurrentUserId(u?._id ?? null))
  }, [loadMessages])

  // Build conversation list: group by other user, take latest message
  const conversations = React.useMemo(() => {
    const meId = currentUserId ? String(currentUserId) : ""
    const byOther = new Map<string, { other: { _id?: string; firstName?: string; lastName?: string }; lastMsg: MessageRow }>()
    for (const m of messages) {
      const senderId = m.sender?._id ? String(m.sender._id) : ""
      const other = senderId === meId ? m.recipient : m.sender
      const otherId = other?._id ? String(other._id) : "unknown"
      const existing = byOther.get(otherId)
      const mDate = m.createdAt ? new Date(m.createdAt).getTime() : 0
      if (!existing || (m.createdAt && mDate > (existing.lastMsg.createdAt ? new Date(existing.lastMsg.createdAt).getTime() : 0))) {
        byOther.set(otherId, { other: other as { _id?: string; firstName?: string; lastName?: string }, lastMsg: m })
      }
    }
    return Array.from(byOther.entries()).map(([id, { other, lastMsg }]) => {
      const name = [other?.firstName, other?.lastName].filter(Boolean).join(" ") || "—"
      const initials = name ? name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase() : "—"
      const preview = (lastMsg.content || "").slice(0, 40) + (lastMsg.content && lastMsg.content.length > 40 ? "..." : "")
      const time = lastMsg.createdAt ? new Date(lastMsg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "—"
      return { id, initials, name, subject: "Message", preview, time, active: selectedRecipientId === id }
    })
  }, [messages, currentUserId, selectedRecipientId])

  const selectedConversation = conversations.find((c) => c.id === selectedRecipientId)
  const conversationMessages = React.useMemo(() => {
    if (!selectedRecipientId || !currentUserId) return []
    const meId = String(currentUserId)
    const otherId = String(selectedRecipientId)
    return messages
      .filter((m) => {
        const s = m.sender?._id ? String(m.sender._id) : ""
        const r = m.recipient?._id ? String(m.recipient._id) : ""
        return (s === meId && r === otherId) || (s === otherId && r === meId)
      })
      .sort((a, b) => (new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime()))
  }, [messages, selectedRecipientId, currentUserId])

  const handleSend = () => {
    const content = composeContent.trim()
    if (!content || !selectedRecipientId || sending) return
    setSending(true)
    api.post("/messages", { recipientId: selectedRecipientId, content })
      .then(() => { setComposeContent(""); loadMessages() })
      .catch(() => {})
      .finally(() => setSending(false))
  }

  return (
    <div className="flex flex-col min-h-screen bg-gray-50/50">
      <Header />
      <NavBar activeTab="" onTabChange={() => {}} />
      
      <main className="flex-1 p-8 max-w-[1600px] mx-auto w-full h-[calc(100vh-140px)]">
        <div className="flex items-center gap-2 mb-4">
             <Button variant="ghost" size="icon" className="h-8 w-8">
                <ChevronLeft className="w-5 h-5 text-gray-500" />
             </Button>
            <div>
                <h1 className="text-xl font-bold text-gray-900">Messages</h1>
                <p className="text-sm text-gray-500">Communicate with your participants</p>
            </div>
        </div>

        <div className="flex h-full bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
             {/* Left Sidebar */}
             <div className="w-80 border-r border-gray-100 flex flex-col">
                 <div className="p-4 space-y-4">
                     <div className="relative">
                         <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                         <Input placeholder="Search messages" className="pl-9 bg-gray-50 border-gray-100 rounded-lg" />
                     </div>

                     <div className="flex border-b border-gray-100">
                         <button 
                            className={`flex-1 pb-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'all' ? 'border-green-500 text-green-600' : 'border-transparent text-gray-500'}`}
                            onClick={() => setActiveTab('all')}
                         >
                            All Messages
                         </button>
                         <button 
                            className={`flex-1 pb-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'unread' ? 'border-green-500 text-green-600' : 'border-transparent text-gray-500'}`}
                            onClick={() => setActiveTab('unread')}
                         >
                            Unread
                         </button>
                     </div>
                 </div>

                 <div className="flex-1 overflow-y-auto">
                     {conversations.length === 0 && (
                       <div className="p-8 text-center text-gray-500">No messages yet</div>
                     )}
                     {conversations.map((msg) => (
                         <div key={msg.id} onClick={() => setSelectedRecipientId(msg.id)} className={`p-4 flex gap-3 cursor-pointer hover:bg-gray-50 transition-colors border-b border-gray-50 ${msg.active ? 'bg-green-50/50' : ''}`}>
                             <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${msg.active ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-600'}`}>
                                 {msg.initials}
                             </div>
                             <div className="flex-1 min-w-0">
                                 <div className="flex items-center justify-between mb-0.5">
                                     <h3 className="text-sm font-bold text-gray-900 truncate">{msg.name}</h3>
                                     <span className="text-xs text-gray-400">{msg.time}</span>
                                 </div>
                                 <p className="text-xs text-gray-600 font-medium mb-0.5">{msg.subject}</p>
                                 <p className="text-xs text-gray-400 truncate">{msg.preview}</p>
                             </div>
                         </div>
                     ))}
                 </div>
             </div>

             {/* Chat Area */}
             <div className="flex-1 flex flex-col min-w-0">
                 {selectedRecipientId && selectedConversation ? (
                   <>
                     {/* Chat Header */}
                     <div className="h-16 px-6 border-b border-gray-100 flex items-center justify-between shrink-0">
                         <div className="flex items-center gap-3">
                             <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-sm font-bold text-blue-600">
                                 {selectedConversation.initials}
                             </div>
                             <div>
                                 <h3 className="font-bold text-gray-900">{selectedConversation.name}</h3>
                                 <p className="text-xs text-gray-500">{selectedConversation.subject}</p>
                             </div>
                         </div>
                         <Button variant="outline" className="text-xs h-8 rounded-lg">View Profile</Button>
                     </div>

                     {/* Chat content */}
                     <div className="flex-1 p-6 overflow-y-auto space-y-6 bg-gray-50/30">
                         {conversationMessages.map((m) => {
                           const isMe = m.sender?._id ? String(m.sender._id) === String(currentUserId) : false
                           const initials = isMe ? "You" : (selectedConversation?.initials ?? "—")
                           const time = m.createdAt ? new Date(m.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "—"
                           return (
                             <div key={m._id} className={`flex gap-4 ${isMe ? "flex-row-reverse" : ""}`}>
                               <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold mt-1 shrink-0 ${isMe ? "bg-green-100 text-green-600" : "bg-blue-100 text-blue-600"}`}>
                                 {initials}
                               </div>
                               <div className={`space-y-1 max-w-[80%] ${isMe ? "text-right" : ""}`}>
                                 <div className={`p-4 rounded-2xl shadow-sm border text-sm leading-relaxed ${isMe ? "bg-green-600 text-white rounded-tr-sm ml-auto" : "bg-white border-gray-100 text-gray-600 rounded-tl-sm"}`}>
                                   {m.content || "—"}
                                 </div>
                                 <span className={`text-xs text-gray-400 block ${isMe ? "pr-1" : "pl-1"}`}>{time}</span>
                               </div>
                             </div>
                           )
                         })}
                         {conversationMessages.length === 0 && (
                           <div className="text-center text-gray-500 text-sm py-8">No messages yet. Start the conversation.</div>
                         )}
                     </div>
                    
                     {/* Input Area */}
                     <div className="p-4 bg-white border-t border-gray-100 shrink-0">
                         <div className="flex items-center gap-2 bg-gray-50 p-2 rounded-xl border border-gray-100">
                             <Button variant="ghost" size="icon" className="text-gray-400 hover:text-gray-600">
                                 <Paperclip className="w-5 h-5" />
                             </Button>
                             <Input 
                                 value={composeContent}
                                 onChange={(e) => setComposeContent(e.target.value)}
                                 onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && (e.preventDefault(), handleSend())}
                                 className="flex-1 border-none shadow-none bg-transparent focus-visible:ring-0 placeholder:text-gray-400" 
                                 placeholder="Type a message..." 
                             />
                             <Button size="icon" onClick={handleSend} disabled={sending || !composeContent.trim()} className="bg-green-600 hover:bg-green-700 text-white rounded-lg disabled:opacity-50">
                                 <Send className="w-4 h-4" />
                             </Button>
                         </div>
                     </div>
                   </>
                 ) : (
                   <div className="flex-1 flex items-center justify-center text-gray-500 text-sm">
                     Select a conversation to view messages
                   </div>
                 )}
             </div>
        </div>
      </main>
    </div>
  )
}
