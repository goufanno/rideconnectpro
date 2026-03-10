import { z } from 'zod';
import { 
  insertCommunitySchema, 
  insertRideOfferSchema, 
  insertOfferInterestSchema,
  insertRideRequestSchema,
  insertRequestResponseSchema,
} from './schema';

export const errorSchemas = {
  validation: z.object({ message: z.string(), field: z.string().optional() }),
  notFound: z.object({ message: z.string() }),
  unauthorized: z.object({ message: z.string() }),
  internal: z.object({ message: z.string() }),
};

const communityResponseSchema = z.object({
  id: z.number(),
  name: z.string(),
  createdAt: z.any(),
});

const offerInterestSchema = z.object({
  id: z.number(),
  offerId: z.number(),
  applicantUsername: z.string(),
  status: z.string(),
  createdAt: z.any(),
});

const requestResponseSchema = z.object({
  id: z.number(),
  requestId: z.number(),
  offererUsername: z.string(),
  status: z.string(),
  createdAt: z.any(),
});

const rideOfferWithInterestsSchema = z.object({
  id: z.number(),
  communityId: z.number(),
  creatorUsername: z.string(),
  startLocation: z.string(),
  destination: z.string(),
  date: z.string(),
  time: z.string(),
  availableSeats: z.number(),
  createdAt: z.any(),
  interests: z.array(offerInterestSchema),
});

const rideRequestWithResponsesSchema = z.object({
  id: z.number(),
  communityId: z.number(),
  creatorUsername: z.string(),
  startLocation: z.string(),
  destination: z.string(),
  date: z.string(),
  createdAt: z.any(),
  responses: z.array(requestResponseSchema),
});

export const api = {
  communities: {
    create: {
      method: 'POST' as const,
      path: '/api/communities' as const,
      input: insertCommunitySchema,
      responses: {
        201: communityResponseSchema,
        400: errorSchemas.validation,
      }
    },
    login: {
      method: 'POST' as const,
      path: '/api/communities/login' as const,
      input: z.object({
        name: z.string().trim().min(1, "Community name is required"),
        password: z.string().length(8, "Password must be exactly 8 characters"),
        username: z.string().trim().min(1, "Username is required").max(40, "Username is too long"),
      }),
      responses: {
        200: z.object({
          community: communityResponseSchema,
          username: z.string(),
        }),
        401: errorSchemas.unauthorized,
      }
    },
  },
  offers: {
    list: {
      method: 'GET' as const,
      path: '/api/communities/:communityId/offers' as const,
      responses: {
        200: z.array(rideOfferWithInterestsSchema),
      }
    },
    create: {
      method: 'POST' as const,
      path: '/api/communities/:communityId/offers' as const,
      input: insertRideOfferSchema.omit({ communityId: true }),
      responses: {
        201: rideOfferWithInterestsSchema,
      }
    },
    addInterest: {
      method: 'POST' as const,
      path: '/api/offers/:offerId/interests' as const,
      input: z.object({ applicantUsername: z.string().trim().min(1).max(40) }),
      responses: {
        201: offerInterestSchema,
      }
    },
    confirmInterest: {
      method: 'PATCH' as const,
      path: '/api/interests/:interestId/confirm' as const,
      input: z.object({ actorUsername: z.string().trim().min(1).max(40) }),
      responses: {
        200: offerInterestSchema,
        404: errorSchemas.notFound,
      }
    },
    cancel: {
      method: 'DELETE' as const,
      path: '/api/offers/:offerId' as const,
      input: z.object({ actorUsername: z.string().trim().min(1).max(40) }),
      responses: {
        200: rideOfferWithInterestsSchema,
        404: errorSchemas.notFound,
        403: errorSchemas.unauthorized,
      }
    },
    withdrawInterest: {
      method: 'DELETE' as const,
      path: '/api/interests/:interestId' as const,
      input: z.object({ actorUsername: z.string().trim().min(1).max(40) }),
      responses: {
        200: offerInterestSchema,
        404: errorSchemas.notFound,
        403: errorSchemas.unauthorized,
      }
    }
  },
  requests: {
    list: {
      method: 'GET' as const,
      path: '/api/communities/:communityId/requests' as const,
      responses: {
        200: z.array(rideRequestWithResponsesSchema),
      }
    },
    create: {
      method: 'POST' as const,
      path: '/api/communities/:communityId/requests' as const,
      input: insertRideRequestSchema.omit({ communityId: true }),
      responses: {
        201: rideRequestWithResponsesSchema,
      }
    },
    addResponse: {
      method: 'POST' as const,
      path: '/api/requests/:requestId/responses' as const,
      input: z.object({ offererUsername: z.string().trim().min(1).max(40) }),
      responses: {
        201: requestResponseSchema,
      }
    },
    acceptResponse: {
      method: 'PATCH' as const,
      path: '/api/responses/:responseId/accept' as const,
      input: z.object({ actorUsername: z.string().trim().min(1).max(40) }),
      responses: {
        200: requestResponseSchema,
        404: errorSchemas.notFound,
      }
    },
    cancel: {
      method: 'DELETE' as const,
      path: '/api/requests/:requestId' as const,
      input: z.object({ actorUsername: z.string().trim().min(1).max(40) }),
      responses: {
        200: rideRequestWithResponsesSchema,
        404: errorSchemas.notFound,
        403: errorSchemas.unauthorized,
      }
    },
    withdrawResponse: {
      method: 'DELETE' as const,
      path: '/api/responses/:responseId' as const,
      input: z.object({ actorUsername: z.string().trim().min(1).max(40) }),
      responses: {
        200: requestResponseSchema,
        404: errorSchemas.notFound,
        403: errorSchemas.unauthorized,
      }
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
