import { pgTable, text, serial, integer, timestamp, unique, pgEnum } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const communities = pgTable("communities", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  password: text("password").notNull(), // exactly 8 chars
  createdAt: timestamp("created_at").defaultNow(),
});

export const offerInterestStatusEnum = pgEnum("offer_interest_status", ["pending", "confirmed", "withdrawn"]);
export const requestResponseStatusEnum = pgEnum("request_response_status", ["pending", "accepted", "withdrawn"]);
export const rideOfferStatusEnum = pgEnum("ride_offer_status", ["active", "cancelled"]);
export const rideRequestStatusEnum = pgEnum("ride_request_status", ["active", "cancelled"]);

export const rideOffers = pgTable("ride_offers", {
  id: serial("id").primaryKey(),
  communityId: integer("community_id").notNull().references(() => communities.id, { onDelete: "cascade" }),
  creatorUsername: text("creator_username").notNull(),
  startLocation: text("start_location").notNull(),
  destination: text("destination").notNull(),
  date: text("date").notNull(),
  time: text("time").notNull(),
  availableSeats: integer("available_seats").notNull(),
  status: rideOfferStatusEnum("status").notNull().default("active"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const offerInterests = pgTable("offer_interests", {
  id: serial("id").primaryKey(),
  offerId: integer("offer_id").notNull().references(() => rideOffers.id, { onDelete: "cascade" }),
  applicantUsername: text("applicant_username").notNull(),
  status: offerInterestStatusEnum("status").notNull().default("pending"),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  offerApplicantUnique: unique("offer_interests_offer_applicant_unique").on(table.offerId, table.applicantUsername),
}));

export const rideRequests = pgTable("ride_requests", {
  id: serial("id").primaryKey(),
  communityId: integer("community_id").notNull().references(() => communities.id, { onDelete: "cascade" }),
  creatorUsername: text("creator_username").notNull(),
  startLocation: text("start_location").notNull(),
  destination: text("destination").notNull(),
  date: text("date").notNull(),
  status: rideRequestStatusEnum("status").notNull().default("active"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const requestResponses = pgTable("request_responses", {
  id: serial("id").primaryKey(),
  requestId: integer("request_id").notNull().references(() => rideRequests.id, { onDelete: "cascade" }),
  offererUsername: text("offerer_username").notNull(),
  status: requestResponseStatusEnum("status").notNull().default("pending"),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  requestOffererUnique: unique("request_responses_request_offerer_unique").on(table.requestId, table.offererUsername),
}));

export const communitiesRelations = relations(communities, ({ many }) => ({
  rideOffers: many(rideOffers),
  rideRequests: many(rideRequests),
}));

export const rideOffersRelations = relations(rideOffers, ({ one, many }) => ({
  community: one(communities, { fields: [rideOffers.communityId], references: [communities.id] }),
  interests: many(offerInterests),
}));

export const offerInterestsRelations = relations(offerInterests, ({ one }) => ({
  offer: one(rideOffers, { fields: [offerInterests.offerId], references: [rideOffers.id] }),
}));

export const rideRequestsRelations = relations(rideRequests, ({ one, many }) => ({
  community: one(communities, { fields: [rideRequests.communityId], references: [communities.id] }),
  responses: many(requestResponses),
}));

export const requestResponsesRelations = relations(requestResponses, ({ one }) => ({
  request: one(rideRequests, { fields: [requestResponses.requestId], references: [rideRequests.id] }),
}));

export const insertCommunitySchema = createInsertSchema(communities)
  .omit({ id: true, createdAt: true })
  .extend({
    name: z.string().trim().min(1, "Community name is required").max(80, "Community name is too long"),
    password: z.string().length(8, "Password must be exactly 8 characters"),
  });
export const insertRideOfferSchema = createInsertSchema(rideOffers)
  .omit({ id: true, createdAt: true, status: true })
  .extend({
    creatorUsername: z.string().trim().min(1, "Username is required").max(40, "Username is too long"),
    startLocation: z.string().trim().min(1, "Start location is required").max(120),
    destination: z.string().trim().min(1, "Destination is required").max(120),
    date: z.string().trim().min(1, "Date is required").max(40),
    time: z.string().trim().min(1, "Time is required").max(20),
    availableSeats: z.number().int().min(1, "At least one seat is required").max(8, "Maximum is 8 seats"),
  });
export const insertOfferInterestSchema = createInsertSchema(offerInterests).omit({ id: true, createdAt: true, status: true });
export const insertRideRequestSchema = createInsertSchema(rideRequests)
  .omit({ id: true, createdAt: true, status: true })
  .extend({
    creatorUsername: z.string().trim().min(1, "Username is required").max(40, "Username is too long"),
    startLocation: z.string().trim().min(1, "Start location is required").max(120),
    destination: z.string().trim().min(1, "Destination is required").max(120),
    date: z.string().trim().min(1, "Date is required").max(40),
  });
export const insertRequestResponseSchema = createInsertSchema(requestResponses).omit({ id: true, createdAt: true, status: true });

// Types
export type Community = typeof communities.$inferSelect;
export type RideOffer = typeof rideOffers.$inferSelect;
export type OfferInterest = typeof offerInterests.$inferSelect;
export type RideRequest = typeof rideRequests.$inferSelect;
export type RequestResponse = typeof requestResponses.$inferSelect;

export type CommunityResponse = Omit<Community, 'password'>;

export type RideOfferWithInterests = RideOffer & { interests: OfferInterest[] };
export type RideRequestWithResponses = RideRequest & { responses: RequestResponse[] };
export type InsertCommunity = z.infer<typeof insertCommunitySchema>;
export type InsertRideOffer = z.infer<typeof insertRideOfferSchema>;
export type InsertOfferInterest = z.infer<typeof insertOfferInterestSchema>;
export type InsertRideRequest = z.infer<typeof insertRideRequestSchema>;
export type InsertRequestResponse = z.infer<typeof insertRequestResponseSchema>;
