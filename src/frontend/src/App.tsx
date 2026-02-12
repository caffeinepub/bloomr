import { useInternetIdentity } from './hooks/useInternetIdentity';
import { useGetCallerUserProfile } from './hooks/useQueries';
import OnboardingPage from './pages/OnboardingPage';
import MatchingPage from './pages/MatchingPage';
import ChatRoomPage from './pages/ChatRoomPage';
import AppLayout from './components/AppLayout';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';

export default function App() {
  const { identity, login, clear, loginStatus } = useInternetIdentity();
  const { data: userProfile, isLoading: profileLoading, isFetched } = useGetCallerUserProfile();

  const isAuthenticated = !!identity;
  const isInitializing = loginStatus === 'initializing';

  // Show loading screen during initialization
  if (isInitializing) {
    return (
      <div className="flex min-h-screen items-center justify-center themed-bg">
        <div className="flex flex-col items-center gap-4 themed-content">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Initializing...</p>
        </div>
      </div>
    );
  }

  // Show login screen if not authenticated
  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center themed-bg">
        <AppLayout>
          <div className="flex flex-col items-center gap-8 text-center themed-content">
            <div className="space-y-3">
              <h1 className="text-5xl font-bold tracking-tight">Welcome to Bloomr</h1>
              <p className="text-xl text-muted-foreground max-w-md">
                Connect with fellow founders, share ideas, and grow together
              </p>
            </div>
            <Button
              onClick={login}
              disabled={loginStatus === 'logging-in'}
              size="lg"
              className="px-8 shadow-warm"
            >
              {loginStatus === 'logging-in' ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Connecting...
                </>
              ) : (
                'Get Started'
              )}
            </Button>
          </div>
        </AppLayout>
      </div>
    );
  }

  // Show loading while fetching profile
  if (profileLoading || !isFetched) {
    return (
      <div className="flex min-h-screen items-center justify-center themed-bg">
        <div className="flex flex-col items-center gap-4 themed-content">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Loading your profile...</p>
        </div>
      </div>
    );
  }

  // Show onboarding if no profile exists
  if (!userProfile) {
    return <OnboardingPage />;
  }

  // Check URL for room ID
  const urlParams = new URLSearchParams(window.location.search);
  const roomId = urlParams.get('room');

  // Show chat room if room ID exists
  if (roomId) {
    return <ChatRoomPage roomId={BigInt(roomId)} />;
  }

  // Show matching page by default
  return <MatchingPage />;
}

