import { and, eq, ne } from "drizzle-orm";
import { db } from "../db";
import {
  requestResponses,
  rideRequests,
  type InsertRequestResponse,
  type InsertRideRequest,
  type RequestResponse,
  type RideRequest,
  type RideRequestWithResponses,
} from "@shared/schema";

export class RequestRepository {
  async findById(requestId: number): Promise<RideRequest | undefined> {
    const [request] = await db.select().from(rideRequests).where(eq(rideRequests.id, requestId));
    return request;
  }

  async findManyByCommunity(communityId: number): Promise<RideRequestWithResponses[]> {
    return db.query.rideRequests.findMany({
      where: and(eq(rideRequests.communityId, communityId), eq(rideRequests.status, "active")),
      with: {
        responses: {
          where: ne(requestResponses.status, "withdrawn"),
        },
      },
      orderBy: (requests, { desc }) => [desc(requests.createdAt)],
    });
  }

  async create(data: InsertRideRequest): Promise<RideRequestWithResponses> {
    const [request] = await db.insert(rideRequests).values(data).returning();
    return { ...request, responses: [] };
  }

  async findResponseById(responseId: number): Promise<RequestResponse | undefined> {
    const [response] = await db.select().from(requestResponses).where(eq(requestResponses.id, responseId));
    return response;
  }

  async findResponseByRequestAndOfferer(requestId: number, offererUsername: string): Promise<RequestResponse | undefined> {
    const [response] = await db
      .select()
      .from(requestResponses)
      .where(and(eq(requestResponses.requestId, requestId), eq(requestResponses.offererUsername, offererUsername)));
    return response;
  }

  async createResponse(data: InsertRequestResponse): Promise<RequestResponse> {
    const [response] = await db.insert(requestResponses).values(data).returning();
    return response;
  }

  async cancelRequest(requestId: number): Promise<RideRequest | undefined> {
    const [request] = await db
      .update(rideRequests)
      .set({ status: "cancelled" })
      .where(eq(rideRequests.id, requestId))
      .returning();
    return request;
  }

  async withdrawResponse(responseId: number): Promise<RequestResponse | undefined> {
    const [response] = await db
      .update(requestResponses)
      .set({ status: "withdrawn" })
      .where(eq(requestResponses.id, responseId))
      .returning();
    return response;
  }

  async reopenResponse(responseId: number): Promise<RequestResponse | undefined> {
    const [response] = await db
      .update(requestResponses)
      .set({ status: "pending" })
      .where(eq(requestResponses.id, responseId))
      .returning();
    return response;
  }
}
