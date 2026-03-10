import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { Navbar } from "@/components/navbar";
import { 
  useOffers, useCreateOffer, useAddInterest, useConfirmInterest, useCancelOffer, useWithdrawInterest 
} from "@/hooks/use-offers";
import { 
  useRequests, useCreateRequest, useAddResponse, useAcceptResponse, useCancelRequest, useWithdrawResponse 
} from "@/hooks/use-requests";
import { format } from "date-fns";
import { 
  MapPin, Calendar as CalendarIcon, Clock, Users, Plus, 
  CheckCircle2, ArrowRight, Map, Car, UserCircle2
} from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";

export default function Dashboard() {
  const { community, username, isAuthenticated } = useAuth();

  if (!isAuthenticated || !community || !username) return null;

  return (
    <div className="min-h-screen bg-background pb-20">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pt-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
          <section className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-display font-bold flex items-center gap-3">
                  Ride Offers
                </h2>
                <p className="text-muted-foreground mt-1">Available seats in your community</p>
              </div>
              <CreateOfferDialog communityId={community.id} username={username} />
            </div>
            
            <OffersList communityId={community.id} username={username} />
          </section>

          <section className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-display font-bold flex items-center gap-3">
                  Ride Requests
                </h2>
                <p className="text-muted-foreground mt-1">Neighbors looking for a lift</p>
              </div>
              <CreateRequestDialog communityId={community.id} username={username} />
            </div>
            
            <RequestsList communityId={community.id} username={username} />
          </section>
        </div>
      </main>
    </div>
  );
}

// --- OFFERS ---

function OffersList({ communityId, username }: { communityId: number, username: string }) {
  const { data: offers, isLoading } = useOffers(communityId);
  const addInterest = useAddInterest(communityId);
  const confirmInterest = useConfirmInterest(communityId);
  const cancelOffer = useCancelOffer(communityId);
  const withdrawInterest = useWithdrawInterest(communityId);
  const { toast } = useToast();

  if (isLoading) return <LoadingSkeletons />;
  if (!offers?.length) return <EmptyState type="offers" />;

  return (
    <div className="space-y-4">
      <AnimatePresence>
        {offers.map((offer) => {
          const isMine = offer.creatorUsername === username;
          const iAmInterested = offer.interests.some(i => i.applicantUsername === username);
          const myInterest = offer.interests.find(i => i.applicantUsername === username);
          const availableNow = offer.availableSeats;
          const hasConfirmedInterests = offer.interests.some(i => i.status === "confirmed");

          return (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              key={offer.id} 
              className="bg-card rounded-3xl p-6 shadow-lg shadow-black/[0.03] border border-border/60 hover:shadow-xl hover:border-border transition-all duration-300"
            >
              <div className="flex justify-between items-start mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center">
                    <UserCircle2 className="w-6 h-6 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="font-semibold text-foreground text-sm">@{offer.creatorUsername}</p>
                    <p className="text-xs text-muted-foreground">Offered a ride</p>
                  </div>
                </div>
                <div className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-wide flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5" />
                  {availableNow} left
                </div>
              </div>

              <div className="grid grid-cols-[1fr_auto_1fr] gap-4 items-center mb-6 px-2">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">From</p>
                  <p className="font-medium text-foreground">{offer.startLocation}</p>
                </div>
                <ArrowRight className="w-5 h-5 text-muted-foreground/50" />
                <div className="text-right">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">To</p>
                  <p className="font-medium text-foreground">{offer.destination}</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-4 mb-6">
                <div className="flex items-center gap-2 text-sm text-muted-foreground bg-secondary/40 px-3 py-1.5 rounded-lg">
                  <CalendarIcon className="w-4 h-4" />
                  {offer.date}
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground bg-secondary/40 px-3 py-1.5 rounded-lg">
                  <Clock className="w-4 h-4" />
                  {offer.time}
                </div>
              </div>

              {/* Actions & Status */}
              <div className="pt-4 border-t border-border/50">
                {!isMine ? (
                  <div className="flex items-center justify-between">
                    {iAmInterested ? (
                      <div className="flex items-center justify-between w-full gap-3">
                        <div className={`flex items-center gap-2 text-sm font-medium ${myInterest?.status === 'confirmed' ? 'text-green-600' : 'text-amber-500'}`}>
                          {myInterest?.status === 'confirmed' ? (
                            <><CheckCircle2 className="w-5 h-5" /> Seat Confirmed!</>
                          ) : (
                            <><Clock className="w-5 h-5" /> Request Pending...</>
                          )}
                        </div>
                        {myInterest?.status === "pending" && (
                          <button
                            disabled={withdrawInterest.isPending}
                            onClick={async () => {
                              try {
                                await withdrawInterest.mutateAsync({ interestId: myInterest.id, actorUsername: username });
                                toast({ title: "Request withdrawn", description: "Your seat request was withdrawn." });
                              } catch (err: any) {
                                toast({ title: "Error", description: err.message, variant: "destructive" });
                              }
                            }}
                            className="px-3 py-1.5 bg-destructive text-destructive-foreground text-xs font-semibold rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50"
                          >
                            Withdraw
                          </button>
                        )}
                      </div>
                    ) : (
                      <button
                        disabled={availableNow <= 0 || addInterest.isPending}
                        onClick={() => addInterest.mutate({ offerId: offer.id, applicantUsername: username })}
                        className="px-5 py-2.5 rounded-xl font-semibold bg-primary text-primary-foreground shadow-md shadow-primary/20 hover:shadow-lg hover:-translate-y-0.5 transition-all text-sm disabled:opacity-50 disabled:pointer-events-none ml-auto"
                      >
                        Request Seat
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Interests ({offer.interests.length})</p>
                      <button
                        disabled={cancelOffer.isPending || hasConfirmedInterests}
                        onClick={async () => {
                          try {
                            await cancelOffer.mutateAsync({ offerId: offer.id, actorUsername: username });
                            toast({ title: "Offer cancelled", description: "Your ride offer has been cancelled." });
                          } catch (err: any) {
                            toast({ title: "Error", description: err.message, variant: "destructive" });
                          }
                        }}
                        className="px-3 py-1.5 bg-destructive text-destructive-foreground text-xs font-semibold rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50"
                      >
                        Cancel
                      </button>
                    </div>
                    {hasConfirmedInterests && (
                      <p className="text-xs text-muted-foreground">This offer cannot be cancelled because at least one rider is already confirmed.</p>
                    )}
                    {offer.interests.length === 0 ? (
                      <p className="text-sm text-muted-foreground italic">No requests yet.</p>
                    ) : (
                      <div className="space-y-2">
                        {offer.interests.map(interest => (
                          <div key={interest.id} className="flex items-center justify-between bg-secondary/30 p-3 rounded-xl border border-border/40">
                            <span className="text-sm font-medium">@{interest.applicantUsername}</span>
                            {interest.status === 'confirmed' ? (
                              <span className="text-xs font-bold text-green-600 flex items-center gap-1">
                                <CheckCircle2 className="w-4 h-4" /> Confirmed
                              </span>
                            ) : (
                              <button
                                onClick={() => confirmInterest.mutate({ interestId: interest.id, actorUsername: username })}
                                disabled={confirmInterest.isPending || availableNow <= 0}
                                className="px-3 py-1.5 bg-foreground text-background text-xs font-semibold rounded-lg hover:bg-foreground/90 transition-colors disabled:opacity-50"
                              >
                                Accept
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

// --- REQUESTS ---

function RequestsList({ communityId, username }: { communityId: number, username: string }) {
  const { data: requests, isLoading } = useRequests(communityId);
  const addResponse = useAddResponse(communityId);
  const acceptResponse = useAcceptResponse(communityId);
  const cancelRequest = useCancelRequest(communityId);
  const withdrawResponse = useWithdrawResponse(communityId);
  const { toast } = useToast();

  if (isLoading) return <LoadingSkeletons />;
  if (!requests?.length) return <EmptyState type="requests" />;

  return (
    <div className="space-y-4">
      <AnimatePresence>
        {requests.map((request) => {
          const isMine = request.creatorUsername === username;
          const iHaveOffered = request.responses.some(r => r.offererUsername === username);
          const myResponse = request.responses.find(r => r.offererUsername === username);
          const isResolved = request.responses.some(r => r.status === 'accepted');

          return (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              key={request.id} 
              className={`bg-card rounded-3xl p-6 shadow-lg border transition-all duration-300 ${isResolved ? 'border-green-200 shadow-green-900/5' : 'border-border/60 shadow-black/[0.03] hover:shadow-xl hover:border-border'}`}
            >
              <div className="flex justify-between items-start mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center">
                    <UserCircle2 className="w-6 h-6 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="font-semibold text-foreground text-sm">@{request.creatorUsername}</p>
                    <p className="text-xs text-muted-foreground">Looking for a ride</p>
                  </div>
                </div>
                {isResolved && (
                  <div className="px-3 py-1 rounded-full bg-green-100 text-green-700 text-xs font-bold uppercase tracking-wide flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Ride Found
                  </div>
                )}
              </div>

              <div className="grid grid-cols-[1fr_auto_1fr] gap-4 items-center mb-6 px-2">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">From</p>
                  <p className="font-medium text-foreground">{request.startLocation}</p>
                </div>
                <ArrowRight className="w-5 h-5 text-muted-foreground/50" />
                <div className="text-right">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">To</p>
                  <p className="font-medium text-foreground">{request.destination}</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-4 mb-6">
                <div className="flex items-center gap-2 text-sm text-muted-foreground bg-secondary/40 px-3 py-1.5 rounded-lg">
                  <CalendarIcon className="w-4 h-4" />
                  {request.date}
                </div>
              </div>

              {/* Actions & Status */}
              <div className="pt-4 border-t border-border/50">
                {!isMine ? (
                  <div className="flex items-center justify-between">
                    {iHaveOffered ? (
                      <div className="flex items-center justify-between w-full gap-3">
                        <div className={`flex items-center gap-2 text-sm font-medium ${myResponse?.status === 'accepted' ? 'text-green-600' : 'text-amber-500'}`}>
                          {myResponse?.status === 'accepted' ? (
                            <><CheckCircle2 className="w-5 h-5" /> Offer Accepted!</>
                          ) : (
                            <><Clock className="w-5 h-5" /> Offer Pending...</>
                          )}
                        </div>
                        {myResponse?.status === "pending" && (
                          <button
                            disabled={withdrawResponse.isPending}
                            onClick={async () => {
                              try {
                                await withdrawResponse.mutateAsync({ responseId: myResponse.id, actorUsername: username });
                                toast({ title: "Offer withdrawn", description: "Your ride offer response was withdrawn." });
                              } catch (err: any) {
                                toast({ title: "Error", description: err.message, variant: "destructive" });
                              }
                            }}
                            className="px-3 py-1.5 bg-destructive text-destructive-foreground text-xs font-semibold rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50"
                          >
                            Withdraw
                          </button>
                        )}
                      </div>
                    ) : (
                      <button
                        disabled={isResolved || addResponse.isPending}
                        onClick={() => addResponse.mutate({ requestId: request.id, offererUsername: username })}
                        className="px-5 py-2.5 rounded-xl font-semibold bg-foreground text-background shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all text-sm disabled:opacity-50 disabled:pointer-events-none ml-auto"
                      >
                        Offer a Ride
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Offers ({request.responses.length})</p>
                      <button
                        disabled={cancelRequest.isPending || isResolved}
                        onClick={async () => {
                          try {
                            await cancelRequest.mutateAsync({ requestId: request.id, actorUsername: username });
                            toast({ title: "Request cancelled", description: "Your ride request has been cancelled." });
                          } catch (err: any) {
                            toast({ title: "Error", description: err.message, variant: "destructive" });
                          }
                        }}
                        className="px-3 py-1.5 bg-destructive text-destructive-foreground text-xs font-semibold rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50"
                      >
                        Cancel
                      </button>
                    </div>
                    {isResolved && (
                      <p className="text-xs text-muted-foreground">This request cannot be cancelled because a ride was already accepted.</p>
                    )}
                    {request.responses.length === 0 ? (
                      <p className="text-sm text-muted-foreground italic">No offers yet.</p>
                    ) : (
                      <div className="space-y-2">
                        {request.responses.map(resp => (
                          <div key={resp.id} className="flex items-center justify-between bg-secondary/30 p-3 rounded-xl border border-border/40">
                            <span className="text-sm font-medium">@{resp.offererUsername} can drive you</span>
                            {resp.status === 'accepted' ? (
                              <span className="text-xs font-bold text-green-600 flex items-center gap-1">
                                <CheckCircle2 className="w-4 h-4" /> Accepted
                              </span>
                            ) : (
                              <button
                                onClick={() => acceptResponse.mutate({ responseId: resp.id, actorUsername: username })}
                                disabled={acceptResponse.isPending || isResolved}
                                className="px-3 py-1.5 bg-primary text-primary-foreground text-xs font-semibold rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50"
                              >
                                Accept
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}


// --- FORMS & DIALOGS ---

function CreateOfferDialog({ communityId, username }: { communityId: number, username: string }) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const create = useCreateOffer(communityId);
  
  const [formData, setFormData] = useState({
    startLocation: "", destination: "", date: "", time: "", availableSeats: 3
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await create.mutateAsync({
        creatorUsername: username,
        ...formData
      });
      toast({ title: "Offer Posted", description: "Your ride offer is now visible to the community." });
      setOpen(false);
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button className="flex items-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground rounded-xl font-semibold text-sm hover:shadow-lg hover:shadow-primary/20 hover:-translate-y-0.5 transition-all">
          <Plus className="w-4 h-4" /> New Offer
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md rounded-3xl p-0 overflow-hidden border-0">
        <div className="p-6 bg-card">
          <DialogHeader className="mb-6">
            <DialogTitle className="text-2xl font-display font-bold">Offer a Ride</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase text-muted-foreground tracking-wide">From</label>
                <input required className="w-full px-4 py-2.5 rounded-xl bg-secondary/50 border border-border focus:bg-background focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all" value={formData.startLocation} onChange={e => setFormData({...formData, startLocation: e.target.value})} placeholder="e.g. Central Station" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase text-muted-foreground tracking-wide">To</label>
                <input required className="w-full px-4 py-2.5 rounded-xl bg-secondary/50 border border-border focus:bg-background focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all" value={formData.destination} onChange={e => setFormData({...formData, destination: e.target.value})} placeholder="e.g. Tech Park" />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase text-muted-foreground tracking-wide">Date</label>
                <input type="date" required className="w-full px-4 py-2.5 rounded-xl bg-secondary/50 border border-border focus:bg-background focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase text-muted-foreground tracking-wide">Time</label>
                <input type="time" required className="w-full px-4 py-2.5 rounded-xl bg-secondary/50 border border-border focus:bg-background focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all" value={formData.time} onChange={e => setFormData({...formData, time: e.target.value})} />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase text-muted-foreground tracking-wide">Available Seats</label>
              <input type="number" min={1} max={8} required className="w-full px-4 py-2.5 rounded-xl bg-secondary/50 border border-border focus:bg-background focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all" value={formData.availableSeats} onChange={e => setFormData({...formData, availableSeats: parseInt(e.target.value)})} />
            </div>

            <div className="pt-4">
              <button type="submit" disabled={create.isPending} className="w-full px-6 py-3.5 rounded-xl font-bold bg-primary text-primary-foreground shadow-lg shadow-primary/20 hover:shadow-xl hover:-translate-y-0.5 transition-all disabled:opacity-50">
                {create.isPending ? "Posting..." : "Post Offer"}
              </button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function CreateRequestDialog({ communityId, username }: { communityId: number, username: string }) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const create = useCreateRequest(communityId);
  
  const [formData, setFormData] = useState({
    startLocation: "", destination: "", date: ""
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await create.mutateAsync({
        creatorUsername: username,
        ...formData
      });
      toast({ title: "Request Posted", description: "The community can now offer you rides." });
      setOpen(false);
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button className="flex items-center gap-2 px-4 py-2.5 bg-foreground text-background rounded-xl font-semibold text-sm hover:shadow-lg hover:-translate-y-0.5 transition-all">
          <Plus className="w-4 h-4" /> New Request
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md rounded-3xl p-0 overflow-hidden border-0">
        <div className="p-6 bg-card">
          <DialogHeader className="mb-6">
            <DialogTitle className="text-2xl font-display font-bold">Request a Ride</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase text-muted-foreground tracking-wide">From</label>
                <input required className="w-full px-4 py-2.5 rounded-xl bg-secondary/50 border border-border focus:bg-background focus:border-foreground focus:ring-2 focus:ring-foreground/10 outline-none transition-all" value={formData.startLocation} onChange={e => setFormData({...formData, startLocation: e.target.value})} placeholder="e.g. Suburbs" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase text-muted-foreground tracking-wide">To</label>
                <input required className="w-full px-4 py-2.5 rounded-xl bg-secondary/50 border border-border focus:bg-background focus:border-foreground focus:ring-2 focus:ring-foreground/10 outline-none transition-all" value={formData.destination} onChange={e => setFormData({...formData, destination: e.target.value})} placeholder="e.g. Airport" />
              </div>
            </div>
            
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase text-muted-foreground tracking-wide">Date (Approximate is fine)</label>
              <input type="text" required className="w-full px-4 py-2.5 rounded-xl bg-secondary/50 border border-border focus:bg-background focus:border-foreground focus:ring-2 focus:ring-foreground/10 outline-none transition-all" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} placeholder="e.g. Friday Morning or 2024-12-01" />
            </div>

            <div className="pt-4">
              <button type="submit" disabled={create.isPending} className="w-full px-6 py-3.5 rounded-xl font-bold bg-foreground text-background shadow-lg shadow-black/10 hover:shadow-xl hover:-translate-y-0.5 transition-all disabled:opacity-50">
                {create.isPending ? "Posting..." : "Post Request"}
              </button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// --- UTILS ---

function LoadingSkeletons() {
  return (
    <div className="space-y-4">
      {[1, 2].map(i => (
        <div key={i} className="bg-card rounded-3xl p-6 border border-border/50 animate-pulse">
          <div className="h-4 bg-secondary w-1/3 rounded mb-6"></div>
          <div className="h-10 bg-secondary w-full rounded-xl mb-4"></div>
          <div className="h-4 bg-secondary w-1/4 rounded"></div>
        </div>
      ))}
    </div>
  );
}

function EmptyState({ type }: { type: 'offers' | 'requests' }) {
  return (
    <div className="py-12 px-6 text-center bg-secondary/30 rounded-3xl border border-dashed border-border">
      <div className="w-16 h-16 bg-background rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
        {type === 'offers' ? <Car className="w-8 h-8 text-muted-foreground/50" /> : <Map className="w-8 h-8 text-muted-foreground/50" />}
      </div>
      <h3 className="text-lg font-semibold text-foreground mb-1">
        No {type === 'offers' ? 'offers' : 'requests'} yet
      </h3>
      <p className="text-sm text-muted-foreground max-w-[250px] mx-auto">
        Be the first to {type === 'offers' ? 'post a ride offer' : 'ask for a lift'} in this community.
      </p>
    </div>
  );
}
