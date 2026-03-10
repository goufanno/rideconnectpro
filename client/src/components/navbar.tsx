import { useAuth } from "@/lib/auth-context";
import { LogOut, Map, CarFront } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Navbar() {
  const { community, username, logout } = useAuth();

  if (!community) return null;

  return (
    <header className="sticky top-0 z-50 w-full glass">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/25">
              <CarFront className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold font-display leading-tight">{community.name}</h1>
              <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">TravelConnect</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/50 border border-border">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-sm font-medium">@{username}</span>
            </div>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={logout}
              className="text-muted-foreground hover:text-foreground hover:bg-secondary rounded-xl transition-all"
              title="Leave Community"
            >
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
