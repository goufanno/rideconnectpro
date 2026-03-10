import type { Express } from "express";
import { api } from "@shared/routes";
import { z } from "zod";
import { OfferService } from "../services/offer-service";
import { parseId, sendError } from "./http-utils";

export function registerOfferRoutes(app: Express, offerService: OfferService) {
  app.get(api.offers.list.path, async (req, res) => {
    try {
      const communityId = parseId(req.params.communityId, "communityId");
      const offers = await offerService.getOffersByCommunity(communityId);
      return res.json(offers);
    } catch (err) {
      return sendError(res, err);
    }
  });

  app.post(api.offers.create.path, async (req, res) => {
    try {
      const communityId = parseId(req.params.communityId, "communityId");
      const body = api.offers.create.input.extend({
        availableSeats: z.coerce.number(),
      }).parse(req.body);
      const offer = await offerService.createOffer({ ...body, communityId });
      return res.status(201).json(offer);
    } catch (err) {
      return sendError(res, err);
    }
  });

  app.post(api.offers.addInterest.path, async (req, res) => {
    try {
      const offerId = parseId(req.params.offerId, "offerId");
      const body = api.offers.addInterest.input.parse(req.body);
      const interest = await offerService.addOfferInterest({ ...body, offerId });
      return res.status(201).json(interest);
    } catch (err) {
      return sendError(res, err);
    }
  });

  app.patch(api.offers.confirmInterest.path, async (req, res) => {
    try {
      const interestId = parseId(req.params.interestId, "interestId");
      const body = api.offers.confirmInterest.input.parse(req.body);
      const interest = await offerService.confirmOfferInterest(interestId, body.actorUsername);
      return res.status(200).json(interest);
    } catch (err) {
      return sendError(res, err);
    }
  });

  app.delete(api.offers.cancel.path, async (req, res) => {
    try {
      const offerId = parseId(req.params.offerId, "offerId");
      const body = api.offers.cancel.input.parse(req.body);
      const offer = await offerService.cancelOffer(offerId, body.actorUsername);
      return res.status(200).json(offer);
    } catch (err) {
      return sendError(res, err);
    }
  });

  app.delete(api.offers.withdrawInterest.path, async (req, res) => {
    try {
      const interestId = parseId(req.params.interestId, "interestId");
      const body = api.offers.withdrawInterest.input.parse(req.body);
      const interest = await offerService.withdrawOfferInterest(interestId, body.actorUsername);
      return res.status(200).json(interest);
    } catch (err) {
      return sendError(res, err);
    }
  });
}
