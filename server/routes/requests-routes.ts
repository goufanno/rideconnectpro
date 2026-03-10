import type { Express } from "express";
import { api } from "@shared/routes";
import { RequestService } from "../services/request-service";
import { parseId, sendError } from "./http-utils";

export function registerRequestRoutes(app: Express, requestService: RequestService) {
  app.get(api.requests.list.path, async (req, res) => {
    try {
      const communityId = parseId(req.params.communityId, "communityId");
      const requests = await requestService.getRequestsByCommunity(communityId);
      return res.json(requests);
    } catch (err) {
      return sendError(res, err);
    }
  });

  app.post(api.requests.create.path, async (req, res) => {
    try {
      const communityId = parseId(req.params.communityId, "communityId");
      const body = api.requests.create.input.parse(req.body);
      const request = await requestService.createRequest({ ...body, communityId });
      return res.status(201).json(request);
    } catch (err) {
      return sendError(res, err);
    }
  });

  app.post(api.requests.addResponse.path, async (req, res) => {
    try {
      const requestId = parseId(req.params.requestId, "requestId");
      const body = api.requests.addResponse.input.parse(req.body);
      const response = await requestService.addRequestResponse({ ...body, requestId });
      return res.status(201).json(response);
    } catch (err) {
      return sendError(res, err);
    }
  });

  app.patch(api.requests.acceptResponse.path, async (req, res) => {
    try {
      const responseId = parseId(req.params.responseId, "responseId");
      const body = api.requests.acceptResponse.input.parse(req.body);
      const response = await requestService.acceptRequestResponse(responseId, body.actorUsername);
      return res.status(200).json(response);
    } catch (err) {
      return sendError(res, err);
    }
  });

  app.delete(api.requests.cancel.path, async (req, res) => {
    try {
      const requestId = parseId(req.params.requestId, "requestId");
      const body = api.requests.cancel.input.parse(req.body);
      const request = await requestService.cancelRequest(requestId, body.actorUsername);
      return res.status(200).json(request);
    } catch (err) {
      return sendError(res, err);
    }
  });

  app.delete(api.requests.withdrawResponse.path, async (req, res) => {
    try {
      const responseId = parseId(req.params.responseId, "responseId");
      const body = api.requests.withdrawResponse.input.parse(req.body);
      const response = await requestService.withdrawRequestResponse(responseId, body.actorUsername);
      return res.status(200).json(response);
    } catch (err) {
      return sendError(res, err);
    }
  });
}
