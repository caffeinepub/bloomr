import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Heart } from 'lucide-react';

interface AppLayoutProps {
  children: React.ReactNode;
}

export default function AppLayout({ children }: AppLayoutProps) {
  const { identity } = useInternetIdentity();
  const isAuthenticated = !!identity;

  return (
    <div className="min-h-screen themed-bg">
      <main className="container mx-auto px-4 themed-content">{children}</main>
      
      {isAuthenticated && (
        <footer className="border-t border-border/50 py-6 mt-12 themed-content backdrop-blur-sm">
          <div className="container text-center text-sm text-muted-foreground">
            <p className="flex items-center justify-center gap-1.5">
              Built with <Heart className="h-3.5 w-3.5 fill-primary text-primary" /> using{' '}
              <a
                href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(
                  typeof window !== 'undefined' ? window.location.hostname : 'bloomr-app'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-foreground hover:underline inline-flex items-center gap-1"
              >
                caffeine.ai
              </a>
            </p>
            <p className="mt-2 text-xs">© {new Date().getFullYear()} Bloomr. All rights reserved.</p>
          </div>
        </footer>
      )}
    </div>
  );
}

