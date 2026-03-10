import type { Express } from "express";
import { api } from "@shared/routes";
import { CommunityService } from "../services/community-service";
import { sendError } from "./http-utils";

export function registerCommunityRoutes(app: Express, communityService: CommunityService) {
  app.post(api.communities.create.path, async (req, res) => {
    try {
      const input = api.communities.create.input.parse(req.body);
      const existing = await communityService.getCommunityByName(input.name);
      if (existing) {
        return res.status(400).json({ message: "Community name already taken" });
      }

      const community = await communityService.createCommunity(input);
      const { password, ...safeCommunity } = community;
      return res.status(201).json(safeCommunity);
    } catch (err) {
      return sendError(res, err);
    }
  });

  app.post(api.communities.login.path, async (req, res) => {
    try {
      const input = api.communities.login.input.parse(req.body);
      const community = await communityService.verifyCommunityLogin(input.name, input.password);
      if (!community) {
        return res.status(401).json({ message: "Invalid community name or password" });
      }

      const { password, ...safeCommunity } = community;
      return res.status(200).json({ community: safeCommunity, username: input.username });
    } catch (err) {
      return sendError(res, err);
    }
  });
}
