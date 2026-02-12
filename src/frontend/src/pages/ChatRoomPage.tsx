import { useState, useEffect, useRef } from 'react';
import { useGetChatRoom, useSendMessage, useGetCallerUserProfile } from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import AppLayout from '../components/AppLayout';
import MessageList from '../components/MessageList';
import InactivityPrompt from '../components/InactivityPrompt';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, Send, AlertCircle, LogOut } from 'lucide-react';
import type { ChatRoomId } from '../backend';

interface ChatRoomPageProps {
  roomId: ChatRoomId;
}

export default function ChatRoomPage({ roomId }: ChatRoomPageProps) {
  const { data: room, isLoading, error } = useGetChatRoom(roomId);
  const { data: userProfile } = useGetCallerUserProfile();
  const { clear } = useInternetIdentity();
  const sendMessage = useSendMessage();
  const [message, setMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [room?.messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || sendMessage.isPending) return;

    try {
      await sendMessage.mutateAsync({ roomId, content: message.trim() });
      setMessage('');
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  const handleLogout = async () => {
    await clear();
    window.location.reload();
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center themed-bg">
        <div className="flex flex-col items-center gap-4 themed-content">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Loading chat room...</p>
        </div>
      </div>
    );
  }

  if (error || !room) {
    return (
      <AppLayout>
        <div className="flex min-h-screen items-center justify-center py-12">
          <Card className="w-full max-w-md glass-card shadow-warm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-destructive">
                <AlertCircle className="h-5 w-5" />
                Room Not Found
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground">
                This chat room doesn't exist or you don't have access to it.
              </p>
              <Button
                onClick={() => (window.location.search = '')}
                className="w-full"
              >
                Back to Matching
              </Button>
            </CardContent>
          </Card>
        </div>
      </AppLayout>
    );
  }

  const isInactive = room.lastActive && Date.now() - Number(room.lastActive) / 1_000_000 > 7200000;

  return (
    <AppLayout>
      <div className="flex h-screen flex-col">
        {/* Header */}
        <div className="border-b border-border/50 bg-card/50 backdrop-blur-sm shadow-soft">
          <div className="container flex items-center justify-between py-4">
            <div>
              <h1 className="text-xl font-bold">Bloomr Chat</h1>
              <p className="text-sm text-muted-foreground">
                {room.participants.length} founders in this room
              </p>
            </div>
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-hidden">
          <div className="container h-full py-6">
            <Card className="flex h-full flex-col glass-card shadow-soft">
              <CardContent className="flex-1 overflow-y-auto p-6">
                {room.messages.length === 0 ? (
                  <div className="flex h-full items-center justify-center">
                    <div className="text-center">
                      <p className="text-muted-foreground">
                        No messages yet. Start the conversation!
                      </p>
                    </div>
                  </div>
                ) : (
                  <>
                    <MessageList
                      messages={room.messages}
                      currentUserName={userProfile?.name || ''}
                    />
                    <div ref={messagesEndRef} />
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Input */}
        <div className="border-t border-border/50 bg-card/50 backdrop-blur-sm shadow-soft">
          <div className="container py-4">
            <form onSubmit={handleSend} className="flex gap-3">
              <Textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Type your message..."
                className="min-h-[60px] max-h-[120px] resize-none bg-background/80"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend(e);
                  }
                }}
              />
              <Button
                type="submit"
                size="lg"
                disabled={!message.trim() || sendMessage.isPending}
                className="shrink-0 shadow-warm"
              >
                {sendMessage.isPending ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <Send className="h-5 w-5" />
                )}
              </Button>
            </form>
          </div>
        </div>

        {isInactive && <InactivityPrompt roomId={roomId} />}
      </div>
    </AppLayout>
  );
}

