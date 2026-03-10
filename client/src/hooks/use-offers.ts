import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type InsertRideOffer } from "@shared/schema";
import { parseResponse } from "@/lib/validation";

async function getApiErrorMessage(res: Response, fallback: string): Promise<string> {
  try {
    const body = await res.json();
    if (body && typeof body.message === "string") {
      return body.message;
    }
  } catch {
    // Ignore JSON parse failures and use fallback.
  }
  return fallback;
}

export function useOffers(communityId: number | undefined) {
  return useQuery({
    queryKey: ["offers", communityId],
    queryFn: async () => {
      if (!communityId) return [];
      const url = buildUrl(api.offers.list.path, { communityId });
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch offers");
      const rawData = await res.json();
      return parseResponse(api.offers.list.responses[200], rawData, "offers.list");
    },
    enabled: !!communityId,
  });
}

export function useCreateOffer(communityId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: Omit<InsertRideOffer, "communityId">) => {
      const url = buildUrl(api.offers.create.path, { communityId });
      const res = await fetch(url, {
        method: api.offers.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error(await getApiErrorMessage(res, "Failed to create offer"));
      const rawData = await res.json();
      return parseResponse(api.offers.create.responses[201], rawData, "offers.create");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["offers", communityId] });
    },
  });
}

export function useAddInterest(communityId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ offerId, applicantUsername }: { offerId: number; applicantUsername: string }) => {
      const url = buildUrl(api.offers.addInterest.path, { offerId });
      const res = await fetch(url, {
        method: api.offers.addInterest.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ applicantUsername }),
      });
      if (!res.ok) throw new Error(await getApiErrorMessage(res, "Failed to add interest"));
      const rawData = await res.json();
      return parseResponse(api.offers.addInterest.responses[201], rawData, "offers.addInterest");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["offers", communityId] });
    },
  });
}

export function useConfirmInterest(communityId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ interestId, actorUsername }: { interestId: number; actorUsername: string }) => {
      const url = buildUrl(api.offers.confirmInterest.path, { interestId });
      const res = await fetch(url, {
        method: api.offers.confirmInterest.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ actorUsername }),
      });
      if (!res.ok) throw new Error(await getApiErrorMessage(res, "Failed to confirm interest"));
      const rawData = await res.json();
      return parseResponse(api.offers.confirmInterest.responses[200], rawData, "offers.confirmInterest");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["offers", communityId] });
    },
  });
}

export function useCancelOffer(communityId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ offerId, actorUsername }: { offerId: number; actorUsername: string }) => {
      const url = buildUrl(api.offers.cancel.path, { offerId });
      const res = await fetch(url, {
        method: api.offers.cancel.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ actorUsername }),
      });
      if (!res.ok) throw new Error(await getApiErrorMessage(res, "Failed to cancel offer"));
      const rawData = await res.json();
      return parseResponse(api.offers.cancel.responses[200], rawData, "offers.cancel");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["offers", communityId] });
    },
  });
}

export function useWithdrawInterest(communityId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ interestId, actorUsername }: { interestId: number; actorUsername: string }) => {
      const url = buildUrl(api.offers.withdrawInterest.path, { interestId });
      const res = await fetch(url, {
        method: api.offers.withdrawInterest.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ actorUsername }),
      });
      if (!res.ok) throw new Error(await getApiErrorMessage(res, "Failed to withdraw request"));
      const rawData = await res.json();
      return parseResponse(api.offers.withdrawInterest.responses[200], rawData, "offers.withdrawInterest");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["offers", communityId] });
    },
  });
}
