{
  "_truncated": true,
  "actions": {
    "_truncated": true,
    "preview": [
      {
        "_truncated": true,
        "keys": [
          "key",
          "displayName",
          "description",
          "type",
          "provider",
          "hasDetailedGuide",
          "creationMethod",
          "ownKeyMetering",
          "capabilities",
          "requiresConnection"
        ],
        "preview": {
          "capabilities": {
            "_truncated": true,
            "preview": [
              {
                "_truncated": true,
                "originalSize": 13,
                "preview": "source.import",
                "type": "string"
              },
              {
                "_truncated": true,
                "originalSize": 12,
                "preview": "apify.source",
                "type": "string"
              }
            ],
            "totalItems": 2,
            "type": "array"
          },
          "creationMethod": {
            "_truncated": true,
            "originalSize": 12,
            "preview": "create_table",
            "type": "string"
          },
          "description": {
            "_truncated": true,
            "originalSize": 53,
            "preview": "Import data from any Apify actor task into your table",
            "type": "string"
          },
          "displayName": {
            "_truncated": true,
            "originalSize": 28,
            "preview": "Import data from Apify actor",
            "type": "string"
          },
          "hasDetailedGuide": true,
          "key": {
            "_truncated": true,
            "originalSize": 12,
            "preview": "apify_import",
            "type": "string"
          },
          "ownKeyMetering": {
            "_truncated": true,
            "originalSize": 16,
            "preview": "perRecordCreated",
            "type": "string"
          },
          "provider": {
            "_truncated": true,
            "originalSize": 5,
            "preview": "Apify",
            "type": "string"
          },
          "requiresConnection": {
            "_truncated": true,
            "originalSize": 5,
            "preview": "apify",
            "type": "string"
          },
          "type": {
            "_truncated": true,
            "originalSize": 6,
            "preview": "source",
            "type": "string"
          }
        },
        "totalKeys": 18,
        "type": "object"
      },
      {
        "_truncated": true,
        "keys": [
          "key",
          "displayName",
          "description",
          "type",
          "provider",
          "hasDetailedGuide",
          "creationMethod",
          "ownKeyMetering",
          "capabilities",
          "requiresConnection"
        ],
        "preview": {
          "capabilities": {
            "_truncated": true,
            "preview": [
              {
                "_truncated": true,
                "originalSize": 18,
                "preview": "enrichment.company",
                "type": "string"
              }
            ],
            "totalItems": 1,
            "type": "array"
          },
          "creationMethod": {
            "_truncated": true,
            "originalSize": 12,
            "preview": "create_field",
            "type": "string"
          },
          "description": {
            "_truncated": true,
            "originalSize": 92,
            "preview": "Enrich companies with firmographic data from Apollo using a domain, LinkedIn URL or website.",
            "type": "string"
          },
          "displayName": {
            "_truncated": true,
            "originalSize": 14,
            "preview": "Enrich Company",
            "type": "string"
          },
          "hasDetailedGuide": true,
          "key": {
            "_truncated": true,
            "originalSize": 21,
            "preview": "apollo_enrich_company",
            "type": "string"
          },
          "ownKeyMetering": {
            "_truncated": true,
            "originalSize": 6,
            "preview": "perRow",
            "type": "string"
          },
          "provider": {
            "_truncated": true,
            "originalSize": 6,
            "preview": "Apollo",
            "type": "string"
          },
          "requiresConnection": {
            "_truncated": true,
            "originalSize": 6,
            "preview": "apollo",
            "type": "string"
          },
          "type": {
            "_truncated": true,
            "originalSize": 4,
            "preview": "cell",
            "type": "string"
          }
        },
        "totalKeys": 17,
        "type": "object"
      },
      {
        "_truncated": true,
        "keys": [
          "key",
          "displayName",
          "description",
          "type",
          "provider",
          "hasDetailedGuide",
          "creationMethod",
          "ownKeyMetering",
          "capabilities",
          "requiresConnection"
        ],
        "preview": {
          "capabilities": {
            "_truncated": true,
            "preview": [
              {
                "_truncated": true,
                "originalSize": 17,
                "preview": "enrichment.person",
                "type": "string"
              }
            ],
            "totalItems": 1,
            "type": "array"
          },
          "creationMethod": {
            "_truncated": true,
            "originalSize": 12,
            "preview": "create_field",
            "type": "string"
          },
          "description": {
            "_truncated": true,
            "originalSize": 91,
            "preview": "Enrich people with work email, title and company details from Apollo using your table data.",
            "type": "string"
          },
          "displayName": {
            "_truncated": true,
            "originalSize": 13,
            "preview": "Enrich Person",
            "type": "string"
          },
          "hasDetailedGuide": true,
          "key": {
            "_truncated": true,
            "originalSize": 20,
            "preview": "apollo_enrich_person",
            "type": "string"
          },
          "ownKeyMetering": {
            "_truncated": true,
            "originalSize": 6,
            "preview": "perRow",
            "type": "string"
          },
          "provider": {
            "_truncated": true,
            "originalSize": 6,
            "preview": "Apollo",
            "type": "string"
          },
          "requiresConnection": {
            "_truncated": true,
            "originalSize": 6,
            "preview": "apollo",
            "type": "string"
          },
          "type": {
            "_truncated": true,
            "originalSize": 4,
            "preview": "cell",
            "type": "string"
          }
        },
        "totalKeys": 17,
        "type": "object"
      }
    ],
    "totalItems": 106,
    "type": "array"
  },
  "message": "Response too large. Some fields were compacted to fit the MCP response limit.",
  "originalSize": 79879,
  "sourceCapabilities": {
    "webhook": {
      "canAccess": true,
      "featureDescription": "Create inbound webhook sources. Available on Pro and Scale plans.",
      "minimumPlan": "Pro"
    }
  },
  "topLevelKeys": [
    "actions",
    "sourceCapabilities"
  ]
}
