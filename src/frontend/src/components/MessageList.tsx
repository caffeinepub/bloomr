import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Bot } from 'lucide-react';
import type { Message } from '../backend';

interface MessageListProps {
  messages: Message[];
  currentUserName: string;
}

export default function MessageList({ messages, currentUserName }: MessageListProps) {
  const formatTimestamp = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1_000_000);
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="space-y-6">
      {messages.map((msg, index) => {
        const isAI = msg.messageType === 'ai';
        const isCurrentUser = msg.sender === currentUserName;

        return (
          <div
            key={index}
            className={`flex gap-3 ${isCurrentUser && !isAI ? 'flex-row-reverse' : ''}`}
          >
            <Avatar className={`h-10 w-10 shrink-0 ${isAI ? 'bg-accent/20 border border-accent/30' : 'bg-secondary/50 border border-border/50'}`}>
              {isAI ? (
                <div className="flex h-full w-full items-center justify-center">
                  <Bot className="h-5 w-5 text-accent" />
                </div>
              ) : (
                <AvatarFallback className="text-xs font-medium bg-transparent">
                  {getInitials(msg.sender)}
                </AvatarFallback>
              )}
            </Avatar>

            <div className={`flex-1 space-y-1 ${isCurrentUser && !isAI ? 'items-end' : ''}`}>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">{msg.sender}</span>
                {isAI && (
                  <Badge variant="secondary" className="text-xs bg-accent/10 text-accent border-accent/30">
                    AI Guide
                  </Badge>
                )}
                <span className="text-xs text-muted-foreground">
                  {formatTimestamp(msg.timestamp)}
                </span>
              </div>

              <div
                className={`rounded-lg px-4 py-3 ${
                  isAI
                    ? 'bg-accent/10 border border-accent/30 shadow-cool'
                    : isCurrentUser
                      ? 'bg-primary text-primary-foreground shadow-warm'
                      : 'bg-secondary/50 border border-border/50'
                }`}
              >
                <p className="whitespace-pre-wrap text-sm leading-relaxed">{msg.content}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

