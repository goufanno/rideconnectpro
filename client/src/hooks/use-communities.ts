import { useMutation } from "@tanstack/react-query";
import { api } from "@shared/routes";
import type { InsertCommunity } from "@shared/schema";
import { parseResponse } from "@/lib/validation";
import { z } from "zod";

export function useCreateCommunity() {
  return useMutation({
    mutationFn: async (data: InsertCommunity & { username: string }) => {
      // Create the community
      const res = await fetch(api.communities.create.path, {
        method: api.communities.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: data.name, password: data.password }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || "Failed to create community");
      }

      const rawData = await res.json();
      const community = parseResponse(api.communities.create.responses[201], rawData, "createCommunity");
      
      return { community, username: data.username };
    },
  });
}

export function useLoginCommunity() {
  return useMutation({
    mutationFn: async (data: z.infer<typeof api.communities.login.input>) => {
      const res = await fetch(api.communities.login.path, {
        method: api.communities.login.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || "Invalid credentials");
      }

      const rawData = await res.json();
      return parseResponse(api.communities.login.responses[200], rawData, "loginCommunity");
    },
  });
}
