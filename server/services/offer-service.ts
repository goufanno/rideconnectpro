import { and, eq } from "drizzle-orm";
import {
  offerInterests,
  rideOffers,
  type InsertOfferInterest,
  type InsertRideOffer,
  type OfferInterest,
  type RideOfferWithInterests,
} from "@shared/schema";
import { db } from "../db";
import { AppError } from "../errors";
import { OfferRepository } from "../repositories/offer-repository";

export class OfferService {
  constructor(private readonly offerRepository: OfferRepository) {}

  getOffersByCommunity(communityId: number): Promise<RideOfferWithInterests[]> {
    return this.offerRepository.findManyByCommunity(communityId);
  }

  createOffer(data: InsertRideOffer): Promise<RideOfferWithInterests> {
    return this.offerRepository.create(data);
  }

  async addOfferInterest(data: InsertOfferInterest): Promise<OfferInterest> {
    const offer = await this.offerRepository.findById(data.offerId);
    if (!offer) {
      throw new AppError("Offer not found", 404);
    }
    if (offer.status !== "active") {
      throw new AppError("This offer is no longer active", 409);
    }
    if (offer.creatorUsername === data.applicantUsername) {
      throw new AppError("You cannot request your own ride", 400);
    }

    const existingInterest = await this.offerRepository.findInterestByOfferAndApplicant(data.offerId, data.applicantUsername);
    if (existingInterest) {
      if (existingInterest.status === "withdrawn") {
        const reopenedInterest = await this.offerRepository.reopenInterest(existingInterest.id);
        if (!reopenedInterest) {
          throw new AppError("Interest not found", 404);
        }
        return reopenedInterest;
      }
      throw new AppError("You already requested this ride", 409);
    }

    return this.offerRepository.createInterest(data);
  }

  async confirmOfferInterest(interestId: number, actorUsername: string): Promise<OfferInterest> {
    return db.transaction(async (tx) => {
      const [interest] = await tx
        .select()
        .from(offerInterests)
        .where(eq(offerInterests.id, interestId));
      if (!interest) {
        throw new AppError("Interest not found", 404);
      }

      // Lock the offer row so concurrent confirmations are serialized.
      const [offer] = await tx
        .select()
        .from(rideOffers)
        .where(eq(rideOffers.id, interest.offerId))
        .for("update");
      if (!offer) {
        throw new AppError("Offer not found", 404);
      }
      if (offer.status !== "active") {
        throw new AppError("This offer is no longer active", 409);
      }

      if (offer.creatorUsername !== actorUsername) {
        throw new AppError("Only the offer creator can confirm requests", 403);
      }

      if (interest.status === "withdrawn") {
        throw new AppError("This request was withdrawn", 409);
      }

      if (interest.status === "confirmed") {
        return interest;
      }

      if (offer.availableSeats <= 0) {
        throw new AppError("No seats left", 409);
      }

      const [updatedInterest] = await tx
        .update(offerInterests)
        .set({ status: "confirmed" })
        .where(and(eq(offerInterests.id, interestId), eq(offerInterests.status, "pending")))
        .returning();

      if (!updatedInterest) {
        throw new AppError("Interest is no longer pending", 409);
      }

      await tx
        .update(rideOffers)
        .set({ availableSeats: offer.availableSeats - 1 })
        .where(eq(rideOffers.id, offer.id));

      return updatedInterest;
    });
  }

  async cancelOffer(offerId: number, actorUsername: string): Promise<RideOfferWithInterests> {
    const offer = await this.offerRepository.findById(offerId);
    if (!offer) {
      throw new AppError("Offer not found", 404);
    }
    if (offer.creatorUsername !== actorUsername) {
      throw new AppError("Only the offer creator can cancel this offer", 403);
    }

    const [confirmedInterest] = await db
      .select()
      .from(offerInterests)
      .where(and(eq(offerInterests.offerId, offerId), eq(offerInterests.status, "confirmed")));

    if (confirmedInterest) {
      throw new AppError("Cannot cancel an offer with confirmed riders", 409);
    }

    if (offer.status === "cancelled") {
      return { ...offer, interests: [] };
    }

    const cancelledOffer = await this.offerRepository.cancelOffer(offerId);
    if (!cancelledOffer) {
      throw new AppError("Offer not found", 404);
    }

    return { ...cancelledOffer, interests: [] };
  }

  async withdrawOfferInterest(interestId: number, actorUsername: string): Promise<OfferInterest> {
    const interest = await this.offerRepository.findInterestById(interestId);
    if (!interest) {
      throw new AppError("Interest not found", 404);
    }
    if (interest.applicantUsername !== actorUsername) {
      throw new AppError("Only the applicant can withdraw this request", 403);
    }
    if (interest.status !== "pending") {
      throw new AppError("Only pending requests can be withdrawn", 409);
    }

    const updatedInterest = await this.offerRepository.withdrawInterest(interestId);
    if (!updatedInterest) {
      throw new AppError("Interest not found", 404);
    }

    return updatedInterest;
  }
}
