import { and, eq, ne } from "drizzle-orm";
import { db } from "../db";
import {
  offerInterests,
  rideOffers,
  type InsertOfferInterest,
  type InsertRideOffer,
  type OfferInterest,
  type RideOffer,
  type RideOfferWithInterests,
} from "@shared/schema";

export class OfferRepository {
  async findById(offerId: number): Promise<RideOffer | undefined> {
    const [offer] = await db.select().from(rideOffers).where(eq(rideOffers.id, offerId));
    return offer;
  }

  async findManyByCommunity(communityId: number): Promise<RideOfferWithInterests[]> {
    return db.query.rideOffers.findMany({
      where: and(eq(rideOffers.communityId, communityId), eq(rideOffers.status, "active")),
      with: {
        interests: {
          where: ne(offerInterests.status, "withdrawn"),
        },
      },
      orderBy: (offers, { desc }) => [desc(offers.createdAt)],
    });
  }

  async create(data: InsertRideOffer): Promise<RideOfferWithInterests> {
    const [offer] = await db.insert(rideOffers).values(data).returning();
    return { ...offer, interests: [] };
  }

  async findInterestById(interestId: number): Promise<OfferInterest | undefined> {
    const [interest] = await db.select().from(offerInterests).where(eq(offerInterests.id, interestId));
    return interest;
  }

  async findInterestByOfferAndApplicant(offerId: number, applicantUsername: string): Promise<OfferInterest | undefined> {
    const [interest] = await db
      .select()
      .from(offerInterests)
      .where(and(eq(offerInterests.offerId, offerId), eq(offerInterests.applicantUsername, applicantUsername)));
    return interest;
  }

  async createInterest(data: InsertOfferInterest): Promise<OfferInterest> {
    const [interest] = await db.insert(offerInterests).values(data).returning();
    return interest;
  }

  async cancelOffer(offerId: number): Promise<RideOffer | undefined> {
    const [offer] = await db
      .update(rideOffers)
      .set({ status: "cancelled" })
      .where(eq(rideOffers.id, offerId))
      .returning();
    return offer;
  }

  async withdrawInterest(interestId: number): Promise<OfferInterest | undefined> {
    const [interest] = await db
      .update(offerInterests)
      .set({ status: "withdrawn" })
      .where(eq(offerInterests.id, interestId))
      .returning();
    return interest;
  }

  async reopenInterest(interestId: number): Promise<OfferInterest | undefined> {
    const [interest] = await db
      .update(offerInterests)
      .set({ status: "pending" })
      .where(eq(offerInterests.id, interestId))
      .returning();
    return interest;
  }
}
