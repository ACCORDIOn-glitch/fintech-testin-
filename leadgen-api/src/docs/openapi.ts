/**
 * Hand-maintained OpenAPI 3.1 specification.
 *
 * Kept as code (not annotations) so `npm run openapi:check` and
 * `tests/openapi.test.ts` can validate it stays synchronized with the
 * implementation. SECURITY: examples use placeholders only — never put
 * real API_SECRET / GOOGLE_MAPS_API_KEY / service-account values here.
 */

const bearerAuth = {
  type: "http",
  scheme: "bearer",
  bearerFormat: "API_SECRET",
  description:
    "Your API secret from the API_SECRET environment variable. In Swagger UI click Authorize and enter the raw secret (no 'Bearer' prefix — Swagger adds it).",
};

const schemas = {
  Lead: {
    type: "object",
    description: "Normalized business lead collected from the Google Places API.",
    required: [
      "placeId",
      "businessName",
      "niche",
      "address",
      "city",
      "state",
      "source",
      "collectedAt",
    ],
    properties: {
      placeId: { type: "string", example: "ChIJN1t_tDeuEmsRUsoyG83frY" },
      businessName: { type: "string", example: "ACME Plumbing Co." },
      niche: { type: "string", example: "plumber", enum: ["plumber", "electrician"] },
      address: { type: "string", example: "123 Main St, Los Angeles, CA 90001, USA" },
      city: { type: "string", example: "Los Angeles" },
      state: { type: "string", example: "California" },
      postalCode: { type: "string", example: "90001" },
      phone: { type: "string", example: "(213) 555-0100" },
      website: { type: "string", format: "uri", example: "https://example.com" },
      rating: { type: "number", minimum: 0, maximum: 5, example: 4.5 },
      reviewCount: { type: "integer", minimum: 0, example: 42 },
      latitude: { type: "number", example: 34.0522 },
      longitude: { type: "number", example: -118.2437 },
      source: { type: "string", example: "google_places" },
      websiteStatus: {
        type: "string",
        enum: ["active", "unreachable", "missing", "unknown"],
        example: "missing",
      },
      opportunityScore: { type: "integer", minimum: 0, maximum: 100, example: 82 },
      opportunityReason: {
        type: "string",
        example: "Business has a listed phone number but no website detected.",
      },
      collectedAt: { type: "string", format: "date-time", example: "2026-09-30T16:30:00.000Z" },
    },
  },
  LeadSearchRequest: {
    type: "object",
    description: "Trigger a lead search. State defaults to California.",
    required: ["cities", "niches"],
    properties: {
      state: { type: "string", default: "California", example: "California" },
      cities: {
        type: "array",
        minItems: 1,
        maxItems: 25,
        items: { type: "string" },
        example: ["Los Angeles"],
      },
      niches: {
        type: "array",
        minItems: 1,
        maxItems: 10,
        items: { type: "string" },
        description:
          "Accepted variations, e.g. plumber/plumbers/plumbing, electrician/electricians/electrical contractor.",
        example: ["plumber", "electrician"],
      },
      limit_per_niche: {
        type: "integer",
        minimum: 1,
        maximum: 100,
        default: 100,
        description:
          "Cap per city+niche query. Places Text Search returns at most ~60 per query (3 pages x 20).",
        example: 50,
      },
    },
  },
  LeadSearchSummary: {
    type: "object",
    required: ["searched", "newLeads", "duplicates", "saved"],
    properties: {
      searched: { type: "integer", example: 200 },
      newLeads: { type: "integer", example: 145 },
      duplicates: { type: "integer", example: 55 },
      saved: { type: "integer", example: 145 },
    },
  },
  SearchErrorItem: {
    type: "object",
    required: ["city", "niche", "message"],
    properties: {
      city: { type: "string", example: "Fresno" },
      niche: { type: "string", example: "plumber" },
      message: { type: "string", example: "Google Places API quota exceeded." },
    },
  },
  LeadSearchResponse: {
    type: "object",
    required: ["success", "summary", "errors"],
    properties: {
      success: { type: "boolean", example: true },
      summary: { $ref: "#/components/schemas/LeadSearchSummary" },
      errors: { type: "array", items: { $ref: "#/components/schemas/SearchErrorItem" } },
    },
  },
  ApiError: {
    type: "object",
    description: "Predictable failure envelope. Never contains stack traces or secrets.",
    required: ["success", "error"],
    properties: {
      success: { type: "boolean", example: false },
      error: {
        type: "object",
        required: ["code", "message"],
        properties: {
          code: {
            type: "string",
            example: "VALIDATION_ERROR",
            enum: [
              "VALIDATION_ERROR",
              "UNAUTHORIZED",
              "NOT_FOUND",
              "RATE_LIMITED",
              "GOOGLE_PLACES_ERROR",
              "GOOGLE_PLACES_AUTH_ERROR",
              "GOOGLE_PLACES_QUOTA_ERROR",
              "GOOGLE_SHEETS_ERROR",
              "GOOGLE_SHEETS_AUTH_ERROR",
              "RECORDING_DISABLED",
              "RECORDING_ERROR",
              "INTERNAL_ERROR",
            ],
          },
          message: { type: "string", example: "Invalid request." },
        },
      },
    },
  },
  HealthResponse: {
    type: "object",
    required: ["success", "status", "timestamp"],
    properties: {
      success: { type: "boolean", example: true },
      status: { type: "string", example: "ok" },
      timestamp: { type: "string", format: "date-time" },
    },
  },
  ConfigResponse: {
    type: "object",
    required: ["success", "data"],
    properties: {
      success: { type: "boolean", example: true },
      data: {
        type: "object",
        properties: {
          defaultState: { type: "string", example: "California" },
          supportedNiches: {
            type: "array",
            items: { type: "string" },
            example: ["plumber", "electrician"],
          },
          sheetName: { type: "string", example: "Leads" },
          maxLimitPerNiche: { type: "integer", example: 100 },
          maxCities: { type: "integer", example: 25 },
        },
      },
    },
  },
  StatsResponse: {
    type: "object",
    required: ["success", "data"],
    properties: {
      success: { type: "boolean", example: true },
      data: {
        type: "object",
        properties: {
          storedLeads: { type: "integer", example: 145 },
          knownPlaceIds: { type: "integer", example: 145 },
          sheetName: { type: "string", example: "Leads" },
        },
      },
    },
  },
  Recording: {
    type: "object",
    description:
      "Metadata for a browser-session video. Filenames are server-generated; no filesystem paths are exposed.",
    required: ["id", "filename", "createdAt", "duration", "status"],
    properties: {
      id: { type: "string", format: "uuid", example: "9f4c2a1e-3b5d-4f6a-8c7d-9e0f1a2b3c4d" },
      filename: { type: "string", example: "lead-search-2026-09-30T16-30-00.webm" },
      createdAt: { type: "string", format: "date-time" },
      duration: { type: "number", description: "Seconds. Null while recording.", example: 48.2 },
      status: { type: "string", enum: ["recording", "completed", "failed"], example: "completed" },
    },
  },
};

const errorResponses = {
  "400": {
    description: "Invalid request body or unsupported niche.",
    content: {
      "application/json": {
        schema: { $ref: "#/components/schemas/ApiError" },
        example: {
          success: false,
          error: { code: "VALIDATION_ERROR", message: "Invalid request." },
        },
      },
    },
  },
  "401": {
    description: "Missing or invalid Authorization header.",
    content: {
      "application/json": {
        schema: { $ref: "#/components/schemas/ApiError" },
        example: {
          success: false,
          error: { code: "UNAUTHORIZED", message: "Invalid API key." },
        },
      },
    },
  },
  "429": {
    description: "Rate limited (inbound) or Google quota exhausted (outbound).",
    content: {
      "application/json": {
        schema: { $ref: "#/components/schemas/ApiError" },
        example: {
          success: false,
          error: {
            code: "GOOGLE_PLACES_QUOTA_ERROR",
            message: "Google Places API quota exceeded.",
          },
        },
      },
    },
  },
  "500": {
    description: "Unexpected server error. No stack trace is exposed.",
    content: {
      "application/json": {
        schema: { $ref: "#/components/schemas/ApiError" },
        example: {
          success: false,
          error: { code: "INTERNAL_ERROR", message: "An unexpected error occurred." },
        },
      },
    },
  },
  "502": {
    description: "Upstream Google API failure (Places or Sheets).",
    content: {
      "application/json": {
        schema: { $ref: "#/components/schemas/ApiError" },
        example: {
          success: false,
          error: {
            code: "GOOGLE_SHEETS_AUTH_ERROR",
            message: "Unable to authenticate with Google Sheets.",
          },
        },
      },
    },
  },
};

export const openApiSpec = {
  openapi: "3.1.0",
  info: {
    title: "CA Local Lead-Gen API",
    version: "1.0.0",
    description:
      "Discovers California plumbers and electricians via the official Google Places API, scores them, deduplicates against a Google Sheet, and appends new leads in batch. No Maps HTML scraping. Authenticate with the Authorize button using your API_SECRET.",
  },
  servers: [{ url: "http://localhost:3000", description: "Local development" }],
  tags: [
    { name: "System", description: "Health and documentation" },
    { name: "Leads", description: "Lead search, config and stats" },
    {
      name: "Recordings",
      description: "Optional Playwright browser-session recordings (disabled by default)",
    },
  ],
  paths: {
    "/health": {
      get: {
        tags: ["System"],
        summary: "Liveness probe",
        description: "Returns service status. No authentication required.",
        operationId: "getHealth",
        security: [],
        responses: {
          "200": {
            description: "Service is running.",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/HealthResponse" } },
            },
          },
        },
      },
    },
    "/openapi.json": {
      get: {
        tags: ["System"],
        summary: "Raw OpenAPI specification",
        description: "Returns this OpenAPI 3.1 document as JSON. No authentication required.",
        operationId: "getOpenApi",
        security: [],
        responses: {
          "200": { description: "The OpenAPI specification object." },
        },
      },
    },
    "/api/leads/config": {
      get: {
        tags: ["Leads"],
        summary: "Lead search configuration",
        description: "Supported niches, defaults and limits for the search endpoint.",
        operationId: "getLeadsConfig",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": {
            description: "Current configuration.",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/ConfigResponse" } },
            },
          },
          "401": errorResponses["401"],
        },
      },
    },
    "/api/leads/search-and-save": {
      post: {
        tags: ["Leads"],
        summary: "Search Places, qualify, dedupe and save leads",
        description:
          "For each city x niche: queries the Google Places Text Search API (with pagination, quota-aware backoff), fetches Place Details, probes website reachability, scores opportunity, dedupes by Place ID (fallback: name+phone+city) against the Google Sheet, and appends only new leads in a single batch write.",
        operationId: "searchAndSaveLeads",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/LeadSearchRequest" },
              examples: {
                singleCity: {
                  summary: "One city, both niches",
                  value: {
                    state: "California",
                    cities: ["Los Angeles"],
                    niches: ["plumber", "electrician"],
                    limit_per_niche: 50,
                  },
                },
                briefDefault: {
                  summary: "Full brief example (5 cities)",
                  value: {
                    state: "California",
                    cities: ["Los Angeles", "San Diego", "San Jose", "San Francisco", "Sacramento"],
                    niches: ["plumber", "electrician"],
                    limit_per_niche: 100,
                  },
                },
              },
            },
          },
        },
        responses: {
          "200": {
            description:
              "Search completed. Per-query failures appear in `errors` without failing the whole request.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/LeadSearchResponse" },
                example: {
                  success: true,
                  summary: { searched: 200, newLeads: 145, duplicates: 55, saved: 145 },
                  errors: [],
                },
              },
            },
          },
          "400": errorResponses["400"],
          "401": errorResponses["401"],
          "429": errorResponses["429"],
          "500": errorResponses["500"],
          "502": errorResponses["502"],
        },
      },
    },
    "/api/leads/stats": {
      get: {
        tags: ["Leads"],
        summary: "Stored-lead statistics",
        description: "Row counts read from the configured Google Sheet tab.",
        operationId: "getLeadsStats",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": {
            description: "Current sheet statistics.",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/StatsResponse" } },
            },
          },
          "401": errorResponses["401"],
          "500": errorResponses["500"],
          "502": errorResponses["502"],
        },
      },
    },
    "/api/recordings": {
      get: {
        tags: ["Recordings"],
        summary: "List browser recordings",
        description:
          "Returns metadata for recorded browser sessions. Only safe relative identifiers are exposed — never filesystem paths. Requires BROWSER_RECORDING_ENABLED=true.",
        operationId: "listRecordings",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": {
            description: "Recording metadata list.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["success", "data"],
                  properties: {
                    success: { type: "boolean", example: true },
                    data: { type: "array", items: { $ref: "#/components/schemas/Recording" } },
                  },
                },
              },
            },
          },
          "401": errorResponses["401"],
          "500": errorResponses["500"],
        },
      },
    },
    "/api/recordings/start": {
      post: {
        tags: ["Recordings"],
        summary: "Start a browser recording",
        description:
          "Launches Chromium (Playwright) with video recording. Used to audit permitted workflows such as Swagger UI testing. Never used for Maps scraping. Requires BROWSER_RECORDING_ENABLED=true; refused with RECORDING_DISABLED otherwise.",
        operationId: "startRecording",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: false,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  label: {
                    type: "string",
                    description:
                      "Short label used in the timestamped filename (alphanumeric/dash only).",
                    example: "lead-search",
                  },
                  url: {
                    type: "string",
                    format: "uri",
                    description: "Optional starting page, e.g. the local Swagger UI.",
                    example: "http://localhost:3000/docs",
                  },
                },
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Recording started.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["success", "data"],
                  properties: {
                    success: { type: "boolean", example: true },
                    data: { $ref: "#/components/schemas/Recording" },
                  },
                },
              },
            },
          },
          "401": errorResponses["401"],
          "500": errorResponses["500"],
        },
      },
    },
    "/api/recordings/stop": {
      post: {
        tags: ["Recordings"],
        summary: "Stop a browser recording",
        description:
          "Closes the browser, finalizes the .webm video and marks the recording completed.",
        operationId: "stopRecording",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: false,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  id: {
                    type: "string",
                    format: "uuid",
                    description: "Recording id. Defaults to the active recording.",
                  },
                },
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Recording stopped.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["success", "data"],
                  properties: {
                    success: { type: "boolean", example: true },
                    data: { $ref: "#/components/schemas/Recording" },
                  },
                },
              },
            },
          },
          "400": errorResponses["400"],
          "401": errorResponses["401"],
          "500": errorResponses["500"],
        },
      },
    },
  },
  components: {
    securitySchemes: { bearerAuth },
    schemas,
  },
};
