import type { Express } from "express";
import type { Server } from "http";
import { CommunityRepository } from "../repositories/community-repository";
import { OfferRepository } from "../repositories/offer-repository";
import { RequestRepository } from "../repositories/request-repository";
import { CommunityService } from "../services/community-service";
import { OfferService } from "../services/offer-service";
import { RequestService } from "../services/request-service";
import { registerCommunityRoutes } from "./communities-routes";
import { registerOfferRoutes } from "./offers-routes";
import { registerRequestRoutes } from "./requests-routes";

export async function registerRoutes(httpServer: Server, app: Express): Promise<Server> {
  const communityRepository = new CommunityRepository();
  const offerRepository = new OfferRepository();
  const requestRepository = new RequestRepository();

  const communityService = new CommunityService(communityRepository);
  const offerService = new OfferService(offerRepository);
  const requestService = new RequestService(requestRepository);

  registerCommunityRoutes(app, communityService);
  registerOfferRoutes(app, offerService);
  registerRequestRoutes(app, requestService);

  return httpServer;
}
