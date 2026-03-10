import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type InsertRideRequest } from "@shared/schema";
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

export function useRequests(communityId: number | undefined) {
  return useQuery({
    queryKey: ["requests", communityId],
    queryFn: async () => {
      if (!communityId) return [];
      const url = buildUrl(api.requests.list.path, { communityId });
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch requests");
      const rawData = await res.json();
      return parseResponse(api.requests.list.responses[200], rawData, "requests.list");
    },
    enabled: !!communityId,
  });
}

export function useCreateRequest(communityId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: Omit<InsertRideRequest, "communityId">) => {
      const url = buildUrl(api.requests.create.path, { communityId });
      const res = await fetch(url, {
        method: api.requests.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error(await getApiErrorMessage(res, "Failed to create request"));
      const rawData = await res.json();
      return parseResponse(api.requests.create.responses[201], rawData, "requests.create");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["requests", communityId] });
    },
  });
}

export function useAddResponse(communityId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ requestId, offererUsername }: { requestId: number; offererUsername: string }) => {
      const url = buildUrl(api.requests.addResponse.path, { requestId });
      const res = await fetch(url, {
        method: api.requests.addResponse.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ offererUsername }),
      });
      if (!res.ok) throw new Error(await getApiErrorMessage(res, "Failed to add response"));
      const rawData = await res.json();
      return parseResponse(api.requests.addResponse.responses[201], rawData, "requests.addResponse");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["requests", communityId] });
    },
  });
}

export function useAcceptResponse(communityId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ responseId, actorUsername }: { responseId: number; actorUsername: string }) => {
      const url = buildUrl(api.requests.acceptResponse.path, { responseId });
      const res = await fetch(url, {
        method: api.requests.acceptResponse.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ actorUsername }),
      });
      if (!res.ok) throw new Error(await getApiErrorMessage(res, "Failed to accept response"));
      const rawData = await res.json();
      return parseResponse(api.requests.acceptResponse.responses[200], rawData, "requests.acceptResponse");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["requests", communityId] });
    },
  });
}

export function useCancelRequest(communityId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ requestId, actorUsername }: { requestId: number; actorUsername: string }) => {
      const url = buildUrl(api.requests.cancel.path, { requestId });
      const res = await fetch(url, {
        method: api.requests.cancel.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ actorUsername }),
      });
      if (!res.ok) throw new Error(await getApiErrorMessage(res, "Failed to cancel request"));
      const rawData = await res.json();
      return parseResponse(api.requests.cancel.responses[200], rawData, "requests.cancel");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["requests", communityId] });
    },
  });
}

export function useWithdrawResponse(communityId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ responseId, actorUsername }: { responseId: number; actorUsername: string }) => {
      const url = buildUrl(api.requests.withdrawResponse.path, { responseId });
      const res = await fetch(url, {
        method: api.requests.withdrawResponse.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ actorUsername }),
      });
      if (!res.ok) throw new Error(await getApiErrorMessage(res, "Failed to withdraw response"));
      const rawData = await res.json();
      return parseResponse(api.requests.withdrawResponse.responses[200], rawData, "requests.withdrawResponse");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["requests", communityId] });
    },
  });
}
