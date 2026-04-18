# Repository Structure

```
securellm-gateway/
│
├── src/                          # Core backend source code
│   ├── config/
│   │   ├── db.js                 # MongoDB connection handler
│   │   └── env.js                # Centralized environment config
│   │
│   ├── controllers/
│   │   └── aiController.js       # Request/response handlers
│   │
│   ├── middleware/
│   │   ├── inputFilter.js        # Prompt injection detection
│   │   └── rateLimiter.js        # Rate limiting (10 req/min/IP)
│   │
│   ├── models/
│   │   ├── logModel.js           # Audit log schema
│   │   └── attackTestModel.js    # Attack simulation result schema
│   │
│   ├── routes/
│   │   └── aiRoutes.js           # API endpoint definitions
│   │
│   ├── services/
│   │   ├── aiService.js          # Gemini API integration
│   │   ├── outputValidator.js    # AI response safety scoring
│   │   └── attackSimulator.js    # Attack simulation engine
│   │
│   └── utils/
│       ├── logger.js             # Custom colored logger
│       └── responseFormatter.js  # Consistent JSON response helpers
│
├── docs/                          # System documentation
│   ├── architecture.md
│   ├── data-flow.md
│   ├── tech-stack.md
│   └── repository-structure.md
│
├── threat-model/
│   └── threat_model.md           # Threat model & mitigation strategies
│
├── tests/
│   ├── sampleAttacks.json        # Adversarial test inputs
│   └── testEndpoints.js          # Automated endpoint tests
│
├── server.js                      # Application entry point
├── package.json                   # Dependencies & scripts
├── .env.example                   # Environment variable template
├── .gitignore                     # Git exclusions
└── README.md                      # Project overview & setup guide
```

## Design Principles

- **Separation of Concerns** — Each directory has a single responsibility
- **Modularity** — Components are independent and reusable
- **Scalability** — Structure supports future expansion
- **Readability** — Easy for reviewers and collaborators to understand
