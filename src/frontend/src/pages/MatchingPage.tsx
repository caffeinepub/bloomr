import { useEffect, useState } from 'react';
import { useGetActiveChatRooms, useGetCallerUserProfile } from '../hooks/useQueries';
import AppLayout from '../components/AppLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, Users, AlertCircle } from 'lucide-react';

export default function MatchingPage() {
  const { data: userProfile } = useGetCallerUserProfile();
  const { data: chatRooms, isLoading } = useGetActiveChatRooms();
  const [isMatching, setIsMatching] = useState(false);

  useEffect(() => {
    // Check if user is already in a room
    if (chatRooms && chatRooms.length > 0) {
      const mostRecentRoom = chatRooms[0];
      window.location.search = `?room=${mostRecentRoom.id}`;
    }
  }, [chatRooms]);

  const handleFindMatch = () => {
    setIsMatching(true);
    // Since backend matching is not implemented, show waiting state
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center themed-bg">
        <div className="flex flex-col items-center gap-4 themed-content">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Checking for active rooms...</p>
        </div>
      </div>
    );
  }

  return (
    <AppLayout>
      <div className="flex min-h-screen items-center justify-center py-12">
        <Card className="w-full max-w-2xl glass-card shadow-warm">
          <CardHeader className="space-y-2 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 shadow-warm">
              <Users className="h-8 w-8 text-primary" />
            </div>
            <CardTitle className="text-3xl font-bold">
              {isMatching ? 'Finding Your Match...' : `Welcome, ${userProfile?.name}!`}
            </CardTitle>
            <CardDescription className="text-base">
              {isMatching
                ? 'We\'re connecting you with 5 founders at different stages of their journey'
                : 'Ready to connect with fellow founders and share insights?'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {isMatching ? (
              <div className="space-y-6">
                <div className="flex flex-col items-center gap-4 py-8">
                  <Loader2 className="h-12 w-12 animate-spin text-primary" />
                  <p className="text-center text-muted-foreground">
                    This may take a moment as we find the perfect group for you...
                  </p>
                </div>

                <Alert className="border-accent/30 bg-accent/5">
                  <AlertCircle className="h-4 w-4 text-accent" />
                  <AlertDescription>
                    <strong>Waiting for more founders to join</strong>
                    <br />
                    We need at least 6 founders to create a balanced group. You'll be matched as soon as enough founders are available.
                  </AlertDescription>
                </Alert>

                <div className="space-y-3 rounded-lg bg-secondary/30 backdrop-blur-sm p-4 border border-border/50">
                  <p className="font-medium">Your match will include:</p>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-start gap-2">
                      <span className="text-primary">•</span>
                      <span>2 founders with more experience to learn from</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary">•</span>
                      <span>2 founders with less experience you can mentor</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary">•</span>
                      <span>1 founder at a similar stage to relate with</span>
                    </li>
                  </ul>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="space-y-3 rounded-lg bg-secondary/30 backdrop-blur-sm p-4 border border-border/50">
                  <p className="font-medium">What to expect:</p>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-start gap-2">
                      <span className="text-primary">•</span>
                      <span>You'll join a group of 6 founders at different stages</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-accent">•</span>
                      <span>An AI guide will facilitate meaningful conversations</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary">•</span>
                      <span>Share insights, challenges, and learn from each other</span>
                    </li>
                  </ul>
                </div>

                <Button
                  onClick={handleFindMatch}
                  className="w-full shadow-warm"
                  size="lg"
                >
                  Find My Match
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}

