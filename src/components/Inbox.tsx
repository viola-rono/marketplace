import { useState, useEffect, useRef } from 'react';
import { X, Send, ArrowLeft, MessageCircle } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useConversations, useMessages } from '@/hooks/useSupabase';

interface InboxProps {
  fullScreen?: boolean;
  onClose?: () => void;
  initialConversationId?: string;
}

export default function Inbox({ fullScreen = false, onClose, initialConversationId }: InboxProps) {
  const { user, session } = useAuth();
  const { conversations, loading: convsLoading } = useConversations();
  const [selectedConvId, setSelectedConvId] = useState<string | null>(initialConversationId || null);
  const { messages, loading: msgsLoading, sendMessage } = useMessages(selectedConvId);
  const [messageText, setMessageText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialConversationId) setSelectedConvId(initialConversationId);
  }, [initialConversationId]);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (!session?.user) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-3">
        <MessageCircle className="w-12 h-12 text-muted-foreground" />
        <p className="text-muted-foreground text-sm">Please sign in to view your messages</p>
      </div>
    );
  }

  const handleSend = async () => {
    if (!messageText.trim()) return;
    try {
      await sendMessage(messageText, session.user.id);
      setMessageText('');
    } catch (err: any) {
      console.error('Failed to send:', err);
    }
  };

  const selectedConv = conversations.find((c: any) => c.id === selectedConvId);
  const inputBottomClass = fullScreen ? 'bottom-0' : 'bottom-16';

  if (selectedConv) {
    const otherName = selectedConv.buyer_id === session.user.id
      ? selectedConv.seller?.name
      : selectedConv.buyer?.name;

    return (
      <div className={`flex flex-col ${fullScreen ? 'fixed inset-0 z-50 min-h-screen' : 'h-full'} bg-background`}>
        <div className="flex items-center gap-3 p-3 bg-card border-b border-border">
          <button onClick={() => setSelectedConvId(null)} className="inline-flex items-center gap-2 text-sm text-foreground font-medium">
            <ArrowLeft className="w-5 h-5" />
            Return
          </button>
          {selectedConv.products?.images?.[0] && (
            <img src={selectedConv.products.images[0]} alt="" className="w-8 h-8 rounded-md object-cover" />
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground truncate">{selectedConv.products?.title || 'Product'}</p>
            <p className="text-xs text-muted-foreground">{otherName}</p>
          </div>
        </div>

        {/* Messages area - leaves room for input + bottom nav */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2 pb-32">
          {msgsLoading && <p className="text-center text-muted-foreground text-xs py-4">Loading messages...</p>}
          {!msgsLoading && messages.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 gap-2">
              <MessageCircle className="w-10 h-10 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">No messages yet. Say hello!</p>
            </div>
          )}
          {messages.map((msg: any) => (
            <div key={msg.id} className={`flex ${msg.sender_id === session.user.id ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[75%] px-3 py-2 rounded-lg text-sm ${
                msg.sender_id === session.user.id
                  ? 'bg-primary text-primary-foreground rounded-br-sm'
                  : 'bg-card border border-border text-foreground rounded-bl-sm'
              }`}>
                {msg.content}
                <p className="text-[9px] opacity-60 mt-0.5">
                  {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Message input - positioned above bottom nav or screen bottom */}
        <div className={`fixed left-0 right-0 ${inputBottomClass} p-3 border-t border-border bg-card z-50`}> 
          <div className="max-w-lg mx-auto flex gap-2">
            <input
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Type a message..."
              className="flex-1 text-sm border border-input rounded-lg px-3 py-2 bg-background text-foreground"
            />
            <button onClick={handleSend} className="bg-primary text-primary-foreground p-2 rounded-lg">
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`${fullScreen ? 'fixed inset-0 z-50' : ''} bg-background`}>
      <div className="flex items-center justify-between p-3 bg-card border-b border-border">
        <button onClick={onClose} className="inline-flex items-center gap-2 text-sm text-foreground font-medium">
          <ArrowLeft className="w-5 h-5" />
          Return
        </button>
        <h2 className="font-semibold text-foreground">Messages</h2>
        <div className="w-10" />
      </div>
      {convsLoading ? (
        <div className="p-8 text-center text-muted-foreground text-sm">Loading...</div>
      ) : conversations.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 gap-3">
          <MessageCircle className="w-14 h-14 text-muted-foreground" />
          <p className="text-muted-foreground text-sm font-medium">No conversations yet</p>
          <p className="text-xs text-muted-foreground">Message a seller to start chatting</p>
        </div>
      ) : (
        <div className="divide-y divide-border pb-16">
          {conversations.map((conv: any) => {
            const otherName = conv.buyer_id === session.user.id ? conv.seller?.name : conv.buyer?.name;
            const otherAvatar = conv.buyer_id === session.user.id ? conv.seller?.avatar_url : conv.buyer?.avatar_url;
            return (
              <button
                key={conv.id}
                onClick={() => setSelectedConvId(conv.id)}
                className="w-full flex items-center gap-3 p-3 hover:bg-muted/50 transition-colors text-left"
              >
                <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold overflow-hidden flex-shrink-0">
                  {otherAvatar ? <img src={otherAvatar} alt="" className="w-full h-full object-cover" /> : (otherName?.[0] || '?')}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-foreground">{otherName || 'User'}</span>
                    <span className="text-[10px] text-muted-foreground">
                      {new Date(conv.updated_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground truncate">{conv.products?.title}</p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
