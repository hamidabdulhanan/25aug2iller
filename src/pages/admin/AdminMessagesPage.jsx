import { useEffect, useState } from 'react'
import { Inbox } from 'lucide-react'
import { getAllContactMessages } from '../../services/contactService'
import Card from '../../components/ui/Card'

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState([])

  useEffect(() => {
    getAllContactMessages().then(setMessages).catch(() => setMessages([]))
  }, [])

  return (
    <div>
      <h1 className="font-display text-2xl text-cream-50 mb-1">Contact Messages</h1>
      <p className="text-cream-500 text-sm mb-6">
        {messages.length} message{messages.length === 1 ? '' : 's'}
      </p>

      {messages.length === 0 ? (
        <div className="flex flex-col items-center gap-3 text-center py-20 border border-dashed border-charcoal-700 rounded-2xl">
          <Inbox size={28} className="text-amber-500" />
          <p className="text-cream-300 text-sm">No messages yet.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {messages.map((msg) => (
            <Card key={msg.id} className="p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="text-cream-50 font-semibold text-sm">{msg.name}</span>
                <span className="text-cream-500 text-xs">
                  {new Date(msg.createdAt).toLocaleString('en-PK')}
                </span>
              </div>
              <p className="text-cream-500 text-xs mb-3">
                {msg.phone}
                {msg.email ? ` · ${msg.email}` : ''}
              </p>
              <p className="text-cream-100 text-sm leading-relaxed">{msg.message}</p>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
