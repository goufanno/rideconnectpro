import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/lib/auth-context";
import { useLoginCommunity, useCreateCommunity } from "@/hooks/use-communities";
import { useToast } from "@/hooks/use-toast";
import { Car, Route as RouteIcon, MapPin, Users, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Landing() {
  const [isJoin, setIsJoin] = useState(true);
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  
  const [, setLocation] = useLocation();
  const { login } = useAuth();
  const { toast } = useToast();
  
  const loginMutation = useLoginCommunity();
  const createMutation = useCreateCommunity();

  const isPending = loginMutation.isPending || createMutation.isPending;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length !== 8) {
      toast({
        title: "Invalid password",
        description: "Password must be exactly 8 characters.",
        variant: "destructive",
      });
      return;
    }
    if (!name || !username) {
      toast({
        title: "Missing fields",
        description: "Please fill in all fields.",
        variant: "destructive",
      });
      return;
    }

    try {
      if (isJoin) {
        const data = await loginMutation.mutateAsync({ name, password, username });
        login(data.community, data.username);
        toast({ title: "Welcome back!", description: `Joined ${data.community.name}` });
      } else {
        const data = await createMutation.mutateAsync({ name, password, username });
        login(data.community, data.username);
        toast({ title: "Community Created", description: `${data.community.name} is ready.` });
      }
      setLocation("/");
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left visual side */}
      <div className="hidden lg:flex flex-1 relative bg-slate-900 overflow-hidden text-white flex-col justify-between p-12">
        {/* Decorative elements */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff0a_1px,transparent_1px),linear-gradient(to_bottom,#ffffff0a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
        <div className="absolute top-0 right-0 w-[40rem] h-[40rem] bg-primary/20 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/3" />
        
        <div className="relative z-10">
          <div className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center shadow-2xl shadow-primary/20 mb-8">
            <Car className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-5xl font-display font-bold leading-[1.1] mb-6 text-balance">
            Share the journey. <br/>
            Connect with your community.
          </h1>
          <p className="text-xl text-slate-400 max-w-md font-light text-balance">
            A minimal platform to coordinate carpools, save money, and reduce your carbon footprint with people you trust.
          </p>
        </div>

        <div className="relative z-10 grid grid-cols-2 gap-8 max-w-lg">
          <div>
            <MapPin className="w-6 h-6 text-primary mb-3" />
            <h3 className="font-semibold text-lg mb-1">Simple Coordination</h3>
            <p className="text-sm text-slate-400 leading-relaxed">Find overlapping routes and coordinate easily.</p>
          </div>
          <div>
            <Users className="w-6 h-6 text-primary mb-3" />
            <h3 className="font-semibold text-lg mb-1">Trusted Groups</h3>
            <p className="text-sm text-slate-400 leading-relaxed">Closed communities with 8-digit access keys.</p>
          </div>
        </div>
      </div>

      {/* Right form side */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none sm:hidden">
           <div className="absolute top-0 left-0 w-full h-64 bg-primary/5 blur-[80px]" />
        </div>

        <div className="w-full max-w-md relative z-10">
          <div className="text-center mb-10">
            <div className="w-12 h-12 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mx-auto mb-6 lg:hidden">
              <Car className="w-6 h-6" />
            </div>
            <h2 className="text-3xl font-display font-bold text-foreground mb-2">
              {isJoin ? "Join Community" : "Create Community"}
            </h2>
            <p className="text-muted-foreground">
              {isJoin 
                ? "Enter your community details to view rides." 
                : "Set up a new space for your group to share rides."}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-4 bg-card p-6 sm:p-8 rounded-3xl shadow-xl shadow-black/5 border border-border/50">
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-foreground">Community Name</label>
                <input 
                  type="text"
                  required
                  placeholder="e.g. Downtown Office"
                  className="w-full px-4 py-3 rounded-xl bg-background border-2 border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all duration-200"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-foreground">Access Key</label>
                <input 
                  type="password"
                  required
                  maxLength={8}
                  placeholder="Exactly 8 characters"
                  className="w-full px-4 py-3 rounded-xl bg-background border-2 border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all duration-200 font-mono tracking-widest"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-foreground">Your Handle</label>
                <input 
                  type="text"
                  required
                  placeholder="@username"
                  className="w-full px-4 py-3 rounded-xl bg-background border-2 border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all duration-200"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>

              <button 
                type="submit" 
                disabled={isPending}
                className="w-full mt-4 flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-semibold bg-primary text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isPending ? "Connecting..." : (isJoin ? "Enter Community" : "Create & Enter")}
                {!isPending && <ArrowRight className="w-4 h-4" />}
              </button>
            </div>
          </form>

          <div className="mt-8 text-center">
            <button 
              type="button"
              onClick={() => setIsJoin(!isJoin)}
              className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
            >
              {isJoin ? "Need to create a new community?" : "Already have a community access key?"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
