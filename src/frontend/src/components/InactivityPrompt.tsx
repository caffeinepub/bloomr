import { useState } from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import type { ChatRoomId } from '../backend';

interface InactivityPromptProps {
  roomId: ChatRoomId;
}

export default function InactivityPrompt({ roomId }: InactivityPromptProps) {
  const [open, setOpen] = useState(true);

  const handleJoinNew = () => {
    // Navigate back to matching to find a new room
    window.location.search = '';
  };

  const handleDecline = () => {
    // Redirect to Bloomr posts page
    window.location.href = 'https://www.bloomr.world/posts';
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogContent className="glass-card shadow-warm">
        <AlertDialogHeader>
          <AlertDialogTitle>This chat has been quiet for a while</AlertDialogTitle>
          <AlertDialogDescription>
            It looks like the conversation has slowed down. Would you like to join a new room with different founders?
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={handleDecline}>
            No, take me to posts
          </AlertDialogCancel>
          <AlertDialogAction onClick={handleJoinNew} className="shadow-warm">
            Yes, find new room
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

