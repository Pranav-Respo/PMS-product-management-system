# Product Management System (PMS)

A backend application for managing products, merchants, users, inventory
and orders. Built with Node.js, TypeScript, Express.js and PostgreSQL,
with Redis-based caching and background job processing.

------------------------------------------------------------------------
## Overview

The Product Management System (PMS) is a RESTful backend application
designed to manage products, merchants, customers, inventory and orders.

The application supports three account roles:

-   **USER:** Can browse products, place orders and manage their
    profile.
-   **MERCHANT:** Can manage product listings, pricing, inventory and
    view orders.
-   **ADMIN:** Has administrative access to manage users, merchants,
    products and other resources.

The application follows a modular architecture with separate layers for
routing, controllers, business logic and database operations.

It also incorporates Redis caching, asynchronous background job
processing and centralized logging.

## Features
```mermaid
flowchart LR
  subgraph Accounts["Accounts & Access"]
    U["User<br/>Register, profile, ownership"]
    M["Merchant<br/>Listings, pricing, stock"]
    A["Admin<br/>System-wide management"]
    Auth["Auth & RBAC<br/>bcrypt, JWT, refresh rotation"]
  end

  subgraph Commerce["Catalog & Orders"]
    P["Products & Categories<br/>Multi-merchant, active state"]
    O["Orders<br/>Single-merchant, multi-item<br/>TX stock deduction & cancel"]
  end

  subgraph Infra["Performance & Ops"]
    R["Redis Cache<br/>TTL + invalidation"]
    Q["BullMQ + Nodemailer<br/>Async order emails"]
    L["Winston + MongoDB<br/>Request, error & activity logs"]
  end

  U --> O
  M --> P
  Auth -. guards .-> Commerce
  O --> R
  O --> Q
  Commerce --> L
  ```

------------------------------------------------------------------------

## Technology Stack
| Technology | Purpose |
| --- | --- |
| Node.js | JavaScript runtime |
| TypeScript | Static typing |
| Express.js | REST API framework |
| PostgreSQL | Primary relational database |
| Prisma ORM | Database access and migrations |
| MongoDB | Application log storage |
| Redis | Caching and queue storage |
| BullMQ | Background job processing |
| bcrypt | Password hashing |
| jsonwebtoken | JWT generation and verification |
| Nodemailer | Email delivery |
| Winston | Application logging |

------------------------------------------------------------------------

##  System Architecture

The application follows a layered backend architecture.

### High-Level Architecture

``` mermaid
flowchart TD
    Client[HTTP REST Client]
    Router[Express Routes]
    Middleware[Authentication and Authorization Middleware]
    Controller[Controllers]
    Service[Services]
    Repository[Repositories]
    PostgreSQL[(PostgreSQL)]
    Redis[(Redis)]
    MongoDB[(MongoDB)]
    Queue[BullMQ Email Queue]
    Worker[Email Worker]
    SMTP[SMTP / Nodemailer]

    Client --> Router
    Router --> Middleware
    Middleware --> Controller
    Controller --> Service
    Service --> Repository
    Repository --> PostgreSQL

    Service <--> Redis
    Service --> Queue
    Queue --> Redis
    Redis --> Worker
    Worker --> SMTP

    Controller --> MongoDB
```

### Application Layers

| Layer | Responsibility |
| --- | --- |
| Routes | Define API endpoints and middleware |
| Middleware | Handle authentication, authorization and request processing |
| Controllers | Handle HTTP requests and responses |
| Services | Implement application business logic |
| Repositories | Handle database operations |
| Config | Configure external services and connections |
| Jobs | Manage background job producers, queues and workers |
| Utils | Provide reusable helper functions |
------------------------------------------------------------------------

##  Project Structure

The application is organized by business modules.
``` text
src/
├── config/                 # Configuration and connections for databases and Redis
│   ├── database.ts         # PostgreSQL database connection
│   ├── redis.ts            # Redis client for caching
│   └── bullMQRedis.ts      # Redis connection configuration for BullMQ
│
├── middlewares/            # Request processing, security and logging middleware
│   ├── authenticate.ts     # Verifies user authentication using access tokens
│   ├── authorize.ts        # Controls API access based on user roles
│   ├── requestLogger.ts    # Logs incoming HTTP requests and responses
│   ├── activityLogger.ts   # Records important user activities
│   └── errorHandler.ts     # Handles application errors centrally
│
├── modules/                # Business logic organized by application domain
│   ├── auth/               # User and merchant registration, login and token management
│   ├── users/              # User profile and account management
│   ├── merchants/          # Merchant account management
│   ├── products/           # Product creation, retrieval and management
│   ├── categories/         # Product category management
│   ├── orders/             # Order placement, retrieval and cancellation
│   └── merchant-products/  # Manages product listings, pricing and stock for merchants
│
├── jobs/                   # Background job processing using BullMQ
│   ├── producer/           # Adds background jobs to queues
│   ├── queues/             # Defines and manages job queues
│   └── workers/            # Processes queued jobs asynchronously
│
├── services/               # Shared services used across application modules
│   └── email.service.ts    # Handles email delivery using Nodemailer
│
├── utils/                  # Reusable helper functions and common utilities
├── generated/              # Generated Prisma client
├── app.ts                  # Initializes Express and registers middleware and routes
└── server.ts               # Establishes connections and starts the server

prisma/
└── schema.prisma           # Defines database models, relationships and configuration

scripts/
└── seed.ts                 # Populates the database with sample data

tests/
└── emailJobService/        # Tests for background email job functionality

ERD.svg                     # Entity Relationship Diagram of the database
README.md                   # Project overview and setup documentation

```

Each business module separates its routes, controllers, services,
repositories and types.

*Note: Adjust the directory tree to match the final repository
structure.*

------------------------------------------------------------------------

## Database Design

PostgreSQL is used as the primary relational database, with Prisma ORM
handling database access and schema migrations.

### Database Models

The database contains nine models:
| Model | Responsibility |
| --- | --- |
| User | Stores customer account information |
| Merchant | Stores merchant account information |
| Category | Groups products into categories |
| Product | Stores product information |
| MerchantProduct | Represents a merchant's product listing, including price and stock |
| Order | Stores customer orders |
| OrderItem | Stores individual products and quantities within an order |
| UserProduct | Tracks products owned by users and their quantities |
| RefreshToken | Stores hashed refresh tokens and their lifecycle information |
### Entity Relationship Diagram

The ER diagram is generated from the Prisma schema and is stored at the
project root.

```mermaid
erDiagram
    USER {
        UUID id PK
        VARCHAR name
        VARCHAR email UK
        VARCHAR passwordHash
        AccountType role
        BOOLEAN isActive
    }

    MERCHANT {
        UUID id PK
        VARCHAR name
        VARCHAR email UK
        VARCHAR passwordHash
        BOOLEAN isActive
    }

    CATEGORY {
        UUID id PK
        VARCHAR name UK
        VARCHAR description
        BOOLEAN isActive
    }

    PRODUCT {
        UUID id PK
        UUID categoryId FK
        VARCHAR name
        VARCHAR description
        BOOLEAN isActive
    }

    MERCHANT_PRODUCT {
        UUID id PK
        UUID merchantId FK
        UUID productId FK
        DECIMAL price
        INT stock
        BOOLEAN isActive
    }

    ORDER {
        UUID id PK
        UUID userId FK
        UUID merchantId FK
        OrderStatus status
        DECIMAL totalAmount
    }

    ORDER_ITEM {
        UUID id PK
        UUID orderId FK
        UUID merchantProductId FK
        INT quantity
        DECIMAL unitPrice
    }

    USER_PRODUCT {
        UUID userId PK, FK
        UUID productId PK, FK
        INT quantity
        DATETIME acquiredAt
    }

    REFRESH_TOKEN {
        UUID id PK
        VARCHAR tokenHash UK
        UUID userId FK
        UUID merchantId FK
        DATETIME expiresAt
        DATETIME revokedAt
    }

    USER ||--o{ ORDER : places
    MERCHANT ||--o{ ORDER : receives

    CATEGORY ||--o{ PRODUCT : contains

    MERCHANT ||--o{ MERCHANT_PRODUCT : lists
    PRODUCT ||--o{ MERCHANT_PRODUCT : offered_as

    ORDER ||--o{ ORDER_ITEM : contains
    MERCHANT_PRODUCT ||--o{ ORDER_ITEM : purchased_as

    USER ||--o{ USER_PRODUCT : owns
    PRODUCT ||--o{ USER_PRODUCT : owned_as

    USER o|--o{ REFRESH_TOKEN : has
    MERCHANT o|--o{ REFRESH_TOKEN : has
```



------------------------------------------------------------------------


## Authentication and Authorization

The application uses JWT-based authentication and role-based
authorization.

### Password Security

-   Passwords are hashed using bcrypt.
-   Plain-text passwords are never stored in PostgreSQL.

### Token Management

The application uses two types of tokens:
| Token | Purpose | Expiration |
| --- | --- | --- |
| Access Token | Authenticates API requests | 15 minutes |
| Refresh Token | Obtains a new access token | 7 days |

Refresh tokens are hashed before being stored in PostgreSQL.



### Role-Based Authorization - RBAC

The application supports three roles:

-   USER
-   MERCHANT
-   ADMIN

Authentication middleware verifies the access token and identifies the
account.

Authorization middleware checks whether the account has permission to
access the requested resource.

------------------------------------------------------------------------

##  Caching and Background Jobs

### Redis Caching

Redis is used to improve product API performance by reducing repeated
database queries.

Current caching implementation includes:

-   Product data caching.
-   Cache expiration using TTL.
-   Cache invalidation after relevant updates.

### BullMQ Background Jobs

BullMQ is used to process email notifications outside the main HTTP
request-response cycle.

**Email job configuration:**

-   Queue: `email-queue`
-   Job name: `ORDER_PLACED`
-   Retry attempts: 3
-   Backoff strategy: Exponential
-   Initial backoff delay: 1000 ms

The email worker runs as a separate Node.js process from the Express
server.

------------------------------------------------------------------------

## Logging and Error Handling

### Logging

Winston is used as the application logging library.

MongoDB is used to persist application logs.

The logging implementation includes:

-   HTTP request logs.
-   Application error logs.
-   Activity logging where configured.

### Error Handling

The application uses centralized error handling.

-   Custom application errors represent expected operational failures.
-   Async controller errors are forwarded using a `catchAsync` wrapper.
-   A global error-handling middleware formats and sends error
    responses.

------------------------------------------------------------------------

## API Reference

The application exposes RESTful APIs under the `/api` prefix.

| Module | Base Endpoint | Description |
| --- | --- | --- |
| Authentication | `/api/auth` | Registration, login, refresh and logout |
| Users | `/api/users` | User profiles and user management |
| Merchants | `/api/merchants` | Merchant profiles and management |
| Categories | `/api/categories` | Category management |
| Products | `/api/products` | Product management |
| Merchant Products | `/api/merchant-products` | Merchant product listings |
| Orders | `/api/orders` | Order placement and management |


Refer to the HTTP REST Client test collection for complete request
bodies, authentication headers and additional test cases.

------------------------------------------------------------------------

## Getting Started

### Prerequisites

Install the following:

-   Node.js
-   npm
-   PostgreSQL
-   MongoDB
-   Redis

### Clone the Repository

``` bash
git clone <repository-url>
cd product-management-system
```

### Install Dependencies

``` bash
npm install
```

### Configure Environment Variables

Create a `.env` file in the project root.

Refer to the Environment Variables section below.

### Generate Prisma Client

``` bash
npx prisma generate
```

### Apply Database Migrations

For an existing migration history:

``` bash
npx prisma migrate dev
```

### Seed the Database

``` bash
npm run seed
```

------------------------------------------------------------------------

##  Environment Variables

Create a `.env` file and configure the required variables.

| Variable | Description |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `REDIS_URL` | Redis connection string |
| `ACCESS_TOKEN_SECRET` | Access token signing secret |
| `REFRESH_TOKEN_SECRET` | Refresh token signing secret |
| `SMTP_EMAIL` | SMTP sender email |
| `SMTP_APP_PASSWORD` | SMTP application password |
| `ORDER_NOTIFICATION_EMAIL` | Order notification recipient |
| MongoDB connection variable | MongoDB connection string; use the name configured in the application |

Example connection string formats:

``` env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/pms_db"
REDIS_URL="redis://localhost:6379"
```


------------------------------------------------------------------------

## Running the Application

### Start Redis and MongoDB

Ensure both services are running.

### Start the Express Server

``` bash
npm run dev
```

The API server runs on:

``` text
http://localhost:8000
```

### Start the Email Worker

Open another terminal and execute:

``` bash
npm run worker:email
```

The worker runs independently and waits for jobs in the Redis queue.

### Other Available Commands

``` bash
# Generate Prisma client
npx prisma generate

# Apply migrations
npx prisma migrate dev

# Run database seed script
npm run seed

# TypeScript type checking
npx tsc --noEmit
```

------------------------------------------------------------------------

## Testing

APIs are tested using a VS Code REST Client collection, covering authentication, user and merchant management, products, categories, orders, authorization, and validation.

**Background Email Job Testing:** Redis, the Express server, and the email worker are started separately. An order is placed to verify that the email job is queued, processed by the worker, and delivered to the configured notification inbox.
------------------------------------------------------------------------
## API Documentation (Swagger)

Interactive API documentation is available through Swagger UI.

Start the Express server and open:

`http://localhost:8000/api-docs`

Swagger UI allows you to explore API endpoints, view request and response formats, authorize using JWT access tokens, and test APIs directly from the browser.