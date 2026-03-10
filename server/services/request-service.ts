import { and, eq } from "drizzle-orm";
import {
  requestResponses,
  rideRequests,
  type InsertRequestResponse,
  type InsertRideRequest,
  type RequestResponse,
  type RideRequestWithResponses,
} from "@shared/schema";
import { db } from "../db";
import { AppError } from "../errors";
import { RequestRepository } from "../repositories/request-repository";

export class RequestService {
  constructor(private readonly requestRepository: RequestRepository) {}

  getRequestsByCommunity(communityId: number): Promise<RideRequestWithResponses[]> {
    return this.requestRepository.findManyByCommunity(communityId);
  }

  createRequest(data: InsertRideRequest): Promise<RideRequestWithResponses> {
    return this.requestRepository.create(data);
  }

  async addRequestResponse(data: InsertRequestResponse): Promise<RequestResponse> {
    const request = await this.requestRepository.findById(data.requestId);
    if (!request) {
      throw new AppError("Request not found", 404);
    }
    if (request.status !== "active") {
      throw new AppError("This request is no longer active", 409);
    }
    if (request.creatorUsername === data.offererUsername) {
      throw new AppError("You cannot offer on your own request", 400);
    }

    const existingResponse = await this.requestRepository.findResponseByRequestAndOfferer(data.requestId, data.offererUsername);
    if (existingResponse) {
      if (existingResponse.status === "withdrawn") {
        const reopenedResponse = await this.requestRepository.reopenResponse(existingResponse.id);
        if (!reopenedResponse) {
          throw new AppError("Response not found", 404);
        }
        return reopenedResponse;
      }
      throw new AppError("You already offered a ride for this request", 409);
    }

    return this.requestRepository.createResponse(data);
  }

  async acceptRequestResponse(responseId: number, actorUsername: string): Promise<RequestResponse> {
    return db.transaction(async (tx) => {
      const [response] = await tx.select().from(requestResponses).where(eq(requestResponses.id, responseId));
      if (!response) {
        throw new AppError("Response not found", 404);
      }

      // Lock the request row so only one acceptance transaction proceeds at a time.
        const [request] = await tx
          .select()
          .from(rideRequests)
          .where(eq(rideRequests.id, response.requestId))
          .for("update");
      if (!request) {
        throw new AppError("Request not found", 404);
      }
      if (request.status !== "active") {
        throw new AppError("This request is no longer active", 409);
      }

      if (request.creatorUsername !== actorUsername) {
        throw new AppError("Only the request creator can accept offers", 403);
      }

      if (response.status === "withdrawn") {
        throw new AppError("This offer was withdrawn", 409);
      }

      const [alreadyAccepted] = await tx
        .select()
        .from(requestResponses)
        .where(and(eq(requestResponses.requestId, response.requestId), eq(requestResponses.status, "accepted")));

      if (alreadyAccepted && alreadyAccepted.id !== response.id) {
        throw new AppError("A ride has already been accepted for this request", 409);
      }

      if (response.status === "accepted") {
        return response;
      }

      const [updatedResponse] = await tx
        .update(requestResponses)
        .set({ status: "accepted" })
        .where(and(eq(requestResponses.id, responseId), eq(requestResponses.status, "pending")))
        .returning();

      if (!updatedResponse) {
        throw new AppError("Response is no longer pending", 409);
      }

      return updatedResponse;
    });
  }

  async cancelRequest(requestId: number, actorUsername: string): Promise<RideRequestWithResponses> {
    const request = await this.requestRepository.findById(requestId);
    if (!request) {
      throw new AppError("Request not found", 404);
    }
    if (request.creatorUsername !== actorUsername) {
      throw new AppError("Only the request creator can cancel this request", 403);
    }

    const [acceptedResponse] = await db
      .select()
      .from(requestResponses)
      .where(and(eq(requestResponses.requestId, requestId), eq(requestResponses.status, "accepted")));

    if (acceptedResponse) {
      throw new AppError("Cannot cancel a request with an accepted ride", 409);
    }

    if (request.status === "cancelled") {
      return { ...request, responses: [] };
    }

    const cancelledRequest = await this.requestRepository.cancelRequest(requestId);
    if (!cancelledRequest) {
      throw new AppError("Request not found", 404);
    }

    return { ...cancelledRequest, responses: [] };
  }

  async withdrawRequestResponse(responseId: number, actorUsername: string): Promise<RequestResponse> {
    const response = await this.requestRepository.findResponseById(responseId);
    if (!response) {
      throw new AppError("Response not found", 404);
    }
    if (response.offererUsername !== actorUsername) {
      throw new AppError("Only the offerer can withdraw this offer", 403);
    }
    if (response.status !== "pending") {
      throw new AppError("Only pending offers can be withdrawn", 409);
    }

    const updatedResponse = await this.requestRepository.withdrawResponse(responseId);
    if (!updatedResponse) {
      throw new AppError("Response not found", 404);
    }

    return updatedResponse;
  }
}
