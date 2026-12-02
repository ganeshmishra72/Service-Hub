# ServiceHub — AI-Powered Smart Local Home Services Booking Platform

![Next.js](https://img.shields.io/badge/Next.js-16.3.8-000000?logo=nextdotjs)
![React](https://img.shields.io/badge/React-19.2.8-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.1.1-6DB33F?logo=springboot&logoColor=white)
![Java](https://img.shields.io/badge/Java-21%2B-ED8B00?logo=openjdk&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-0.143.0-009688?logo=fastapi&logoColor=white)
![PyTorch](https://img.shields.io/badge/PyTorch-MobileNetV2-EE4C2C?logo=pytorch&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon%20Cloud-4169E1?logo=postgresql&logoColor=white)
![Apache Kafka](https://img.shields.io/badge/Apache%20Kafka-Event--Driven-231F20?logo=apachekafka)
![Redis](https://img.shields.io/badge/Redis-Caching%20%26%20Locks-DC382D?logo=redis&logoColor=white)

ServiceHub is a full-stack, microservices-based home services booking platform that connects customers with verified nearby professionals for **Plumbing**, **Electrical**, **AC Repair**, **Carpentry**, and **Cleaning** services. It integrates a Next.js App Router frontend, Spring Cloud microservices backed by Keycloak and PostgreSQL (Neon), Apache Kafka event streaming, Redis caching and distributed locking, Razorpay Test Mode checkout with PDF tax invoice generation, and a Python FastAPI hybrid Computer Vision + LangChain + Gemini AI diagnostic microservice.

---

## Table of Contents

1. [Project Team & Guidance](#1-project-team--guidance)
2. [Problem Statement & Solution](#2-problem-statement--solution)
3. [Key Features & Implementation Status](#3-key-features--implementation-status)
4. [Technology Stack](#4-technology-stack)
5. [Microservices Architecture](#5-microservices-architecture)
6. [System Architecture](#6-system-architecture)
7. [Project Directory Structure](#7-project-directory-structure)
8. [Installation and Setup (Windows 10/11)](#8-installation-and-setup-windows-1011)
9. [Environment Variables (.env.example)](#9-environment-variables-envexample)
10. [How to Run the Project](#10-how-to-run-the-project)
11. [Application Workflows](#11-application-workflows)
12. [API Documentation](#12-api-documentation)
13. [Database Design](#13-database-design)
14. [AI Integration Architecture](#14-ai-integration-architecture)
15. [Security Architecture](#15-security-architecture)
16. [Testing](#16-testing)
17. [Deployment Architecture](#17-deployment-architecture)
18. [Screenshots](#18-screenshots)
19. [Future Enhancements](#19-future-enhancements)
20. [Known Limitations](#20-known-limitations)
21. [Contributing & License](#21-contributing--license)

---

## 1. Project Team & Guidance

| Team Member | Role | Responsibilities |
| :--- | :--- | :--- |
| **Raghvendra Mishra** | Backend Developer & Integration Lead | Backend architecture, Spring Boot microservices, API development, service integration, authentication, database integration, and overall backend coordination |
| **Venkatesh Ladda** | Frontend Developer & UI Handler | Frontend development, UI implementation, interface design, and user experience |
| **Shruti Lolage** | Frontend Developer | Frontend development, page implementation, and frontend integration |
| **Pranav Tanpure** | AI Developer | AI service development, image recognition, AI-based diagnosis, and intelligent recommendations |

**Project Guide:** Prof. J. N. Kale

---

## 2. Problem Statement & Solution

### Challenges in Traditional Local Home-Service Booking
- **Difficulty finding reliable service providers:** Customers rely on informal referrals without standardized identity/KYC verification or moderated ratings.
- **Lack of transparent provider information:** Service pricing, coverage zones, and provider availability are rarely visible upfront.
- **Manual booking and communication:** Customers often do not know exact technical issue names (e.g., differentiating a compressor fault from a clogged filter) and negotiate via phone calls.
- **Difficulty finding nearby available professionals:** Static directory listings fail to filter providers who are actively online and physically close to the customer's address.
- **Lack of intelligent service recommendations:** Non-technical users struggle to map visible symptoms (leaking pipes, damaged sockets, dirty AC units) to the right service category.
- **Poor booking status visibility:** Customers lack structured stage-by-stage job tracking, digital payment receipts, or clear refund/dispute workflows.

### How ServiceHub Addresses These Problems
- **Hybrid AI Issue Diagnosis:** Customers can upload a photo or chat with the AI assistant (`MobileNetV2` CNN + `LangChain` + `Gemini`) to classify problems, evaluate urgency, and pre-fill booking forms.
- **Location-Aware Provider Matching:** `location-service` pairs browser GPS / saved address coordinates with Haversine and PostGIS distance calculation, coverage radius filtering, and weighted ranking.
- **Verified Onboarding & Moderation:** Admins review provider KYC documents, manage cities/zones, moderate reported reviews, and monitor bookings across a central control plane.
- **Event-Driven Lifecycle & Transparent Billing:** Microservices publish lifecycle events over Apache Kafka, process verified payments (Razorpay Test Mode / HMAC-SHA256), generate binary PDF invoices, split 15% platform commission / 85% provider earnings, and support full/partial refunds.

---

## 3. Key Features & Implementation Status

| Module / Capability | Status | Implementation Notes |
| :--- | :--- | :--- |
| Customer registration, login, OTP & password reset | **Implemented** | Keycloak OAuth2/OIDC tokens, email OTP, SMS OTP (Twilio), and Google sign-in endpoint (`/api/v1/auth/google`) |
| Provider onboarding, KYC & business profile | **Implemented** | KYC document upload/admin review, skills, pricing, holiday calendar, availability toggle |
| Admin dashboard & platform operations | **Implemented** | Provider verification, customer/booking oversight, review moderation, categories/services/pricing, locations, revenue, refunds, audit logs, system settings |
| Role-based access control & auth guards | **Implemented** | Gateway JWT validation, `ROLE_ADMIN`/`ROLE_PROVIDER`/`ROLE_CUSTOMER` header checks, ownership checks, frontend `AuthGuard` and Axios request gate |
| Service & category catalog browsing + Redis cache | **Implemented** | PostgreSQL catalog with Cloudinary image upload and Redis cache-aside + admin eviction |
| AI image diagnosis & conversational assistant | **Implemented** | FastAPI service with 12-class PyTorch `MobileNetV2`, LangChain reasoning, Gemini fallback, SQLite conversation history, and 500-credit user ledger |
| Location-based provider discovery & tracking | **Implemented** | High-accuracy browser geolocation, OpenStreetMap Nominatim reverse geocoding, Leaflet/OSM maps, Haversine & PostGIS `ST_DWithin` |
| Booking creation & execution workflow | **Implemented** | Full status machine (`REQUESTED` $\rightarrow$ `COMPLETED`), status audit history, materials & execution photo logs |
| Kafka event-driven notifications & in-app inbox | **Implemented** | 4 Kafka topics with idempotent PostgreSQL deduplication and `.DLT` dead-letter topics |
| Payments, 15% commission & PDF invoices | **Implemented** | Razorpay Test Mode / HMAC-SHA256 checkout, webhook deduplication, Apache PDFBox binary PDF invoices, full/partial refunds |
| Ratings, reviews & abuse moderation | **Implemented** | Verified-booking reviews, rating aggregation, review reporting, admin hide/publish |
| Live WebSocket STOMP push broker | **Partial** | `NotificationWebSocketService` delivery hook exists targeting `/user/queue/notifications`; full `@EnableWebSocketMessageBroker` endpoint configuration is not yet wired |
| Live inter-service provider skill lookup in matcher | **Partial** | `DefaultProviderDirectoryClient` acts as fallback when provider-directory HTTP lookup is unconfigured; real distance/radius/location matching is active |
| Multi-provider live bidding / real-time customer-provider chat | **Planned** | Current `/messages` hosts persisted AI diagnostic & support threads; peer-to-peer WebSocket chat is planned |

---

## 4. Technology Stack

| Layer | Technologies Verified in Repository |
| :--- | :--- |
| **Frontend** | Next.js `16.3.8` (App Router, Turbopack), React `19.2.8`, TypeScript `5`, Tailwind CSS `4`, TanStack React Query `5.103.1`, Zustand `5.0.15`, Axios `1.20.0`, Formik + Yup, Motion, Lucide React, React Icons, Leaflet (OpenStreetMap CDN) + Nominatim reverse geocoding, Vitest `3.2.4` |
| **Backend Microservices** | Java 21+, Spring Boot `4.1.1` (`4.0.8` in `user-service`), Spring Cloud `2025.1.3` (Gateway Server WebMVC, Netflix Eureka, OpenFeign), Spring Security OAuth2 Resource Server, Spring Data JPA / Hibernate, ModelMapper `3.2.6`, SpringDoc OpenAPI `3.1.0`, Apache PDFBox `3.0.7`, Lombok |
| **Databases & Caching** | PostgreSQL / Neon Serverless PostgreSQL (8 isolated service databases), SQLite (`ai-service/data/conversations.db`), Redis (Spring Data Redis / Lettuce), H2 (test scope) |
| **AI / ML Microservice** | Python `3.11+` / `3.14`, FastAPI `0.143.0`, Uvicorn `0.54.0`, PyTorch (`torch==2.14.1+cpu`, `torchvision==0.29.1+cpu`), `mobilenet_v2` (and `efficientnet_b0` loader support), Pillow `12.3.0`, LangChain `1.4.4`, `langchain-google-genai`, `google-genai`, Pydantic v2, pytest `9.1.1` |
| **Infrastructure & Integrations** | Keycloak IAM, Apache Kafka (KRaft or ZooKeeper+Kafka via Docker Compose), Docker & Docker Compose, Razorpay Java SDK `1.4.6`, Cloudinary SDK `1.39.0`, Twilio SDK `12.1.1`, Spring Mail (SMTP) |

---

## 5. Microservices Architecture

ServiceHub splits backend responsibilities into **11 standalone deployable services**:

| # | Service | Registry Name | Port | Database / Store | Core Responsibility |
| :-: | :--- | :--- | :-: | :--- | :--- |
| 1 | **Service Registry** | `EUREKA_SERVER` | `8761` | — | Netflix Eureka server for service discovery |
| 2 | **API Gateway** | `API-GATEWAY` | `8080` | — | Single public entry point, CORS, Keycloak JWT validation, identity header propagation (`X-User-Id`, `X-User-Roles`), internal route blocking |
| 3 | **Auth Service** | `AUTH-SERVICE` | `8081` | `service_hub_auth_db` | Keycloak user lifecycle, login/refresh/logout, Google OAuth endpoint, Email/SMS OTP, password reset, admin audit logs & system settings |
| 4 | **User Service** | `USER-SERVICE` | `8082` | `service_hub_user_db` | Customer & provider profiles, addresses (with lat/lng), KYC documents, provider skills/pricing/holidays, support tickets, 500 AI Credit ledger |
| 5 | **Service Catalog** | `SERVICE-CATLOG` | `8083` | `service_hub_service-catalog_db` + Redis | Service categories, catalog items, dynamic pricing rules, Cloudinary media uploads, Redis cache-aside & admin eviction |
| 6 | **Booking Service** | `BOOKING-SERVICE` | `8084` | `service_hub_booking_db` + Redis + Kafka | Booking lifecycle state machine, execution materials/photos, AI analysis persistence, customer/provider/admin booking APIs, Redis rate limiting |
| 7 | **Location Service** | `LOCATION-SERVICE` | `8085` | `service_hub_location_db` + Redis + Kafka | Cities/zones, provider service coverage, Haversine & PostGIS `ST_DWithin` nearby matching, match scoring, live tracking, Redis locks |
| 8 | **Notification Service** | `NOTIFICATION-SERVICE` | `8086` | `service_hub_notification_db` + Kafka | Multi-topic Kafka consumer (`notification-service-group`), in-app notifications, unread badge count, admin alerts |
| 9 | **Review Service** | `REVIEW-SERVICE` | `8087` | `service_hub_review_db` | Verified-booking reviews, provider average ratings, abuse reporting, admin moderation |
| 10 | **Payment Service** | `PAYMENT-SERVICE` | `8088` | `service_hub_payment_db` + Redis + Kafka | Razorpay Test Mode / HMAC-SHA256 verification, webhook deduplication, Apache PDFBox invoices, full/partial refunds, 15% commission & 85% provider earnings |
| 11 | **AI Service** | *(FastAPI)* | `8089` | SQLite (`conversations.db`) | Image preprocessing, PyTorch `MobileNetV2` CV inference, LangChain & Gemini multimodal fallback, conversational AI assistant, catalog enrichment |

### High-Level Service Architecture

```mermaid
flowchart TB
    Users["Customer / Provider / Admin Browser"] --> FE["Next.js 16 Frontend (:3000)"]
    Users -->|Browser Geolocation & Nominatim / OSM Tiles| FE

    FE -->|HTTPS / REST + Bearer JWT| GW["API Gateway (:8080)<br/>Keycloak JWT Validation & Identity Headers"]

    Eureka["Eureka Service Registry (:8761)"] -.->|Service Discovery| GW
    Eureka -.->|Registration| Auth & User & Catalog & Booking & Location & Notif & Review & Payment

    GW -->|/api/v1/auth, admin/audit-logs, admin/settings| Auth["Auth Service (:8081)"]
    GW -->|/api/v1/customers, providers, addresses, admin/kyc, ai/credits| User["User Service (:8082)"]
    GW -->|/api/v1/categories, services| Catalog["Service Catalog (:8083)"]
    GW -->|/api/v1/bookings, provider/bookings, admin/bookings| Booking["Booking Service (:8084)"]
    GW -->|/api/v1/matching, providers/me/location, coverage, admin/locations| Location["Location Service (:8085)"]
    GW -->|/api/v1/notifications, admin/alerts| Notif["Notification Service (:8086)"]
    GW -->|/api/v1/reviews, admin/reviews| Review["Review Service (:8087)"]
    GW -->|/api/v1/payments| Payment["Payment Service (:8088)"]
    GW -->|/api/v1/ai/*| AI["FastAPI AI Service (:8089)"]

    Auth --> Keycloak["Keycloak IAM (:8443)"]
    Auth --> AuthDB[("Neon PostgreSQL<br/>service_hub_auth_db")]
    Auth -->|Email & SMS OTP| ExtMsg["SMTP / Twilio"]

    User --> UserDB[("Neon PostgreSQL<br/>service_hub_user_db")]
    User & Catalog -->|Images| Cloud["Cloudinary"]

    Catalog --> CatalogDB[("Neon PostgreSQL<br/>service_hub_service-catalog_db")]
    Catalog <--> Redis[("Redis (:6379)")]

    Booking --> BookingDB[("Neon PostgreSQL<br/>service_hub_booking_db")]
    Booking <--> Redis
    Location --> LocationDB[("Neon PostgreSQL<br/>service_hub_location_db")]
    Location <--> Redis

    Payment --> PaymentDB[("Neon PostgreSQL<br/>service_hub_payment_db")]
    Payment <--> Redis
    Payment --> Razorpay["Razorpay Gateway"]

    Review --> ReviewDB[("Neon PostgreSQL<br/>service_hub_review_db")]
    Notif --> NotifDB[("Neon PostgreSQL<br/>service_hub_notification_db")]

    Booking <-->|Events| Kafka[["Apache Kafka (:9092)"]]
    Location <-->|Events| Kafka
    Payment -->|Events| Kafka
    Kafka -->|Consume All Topics + DLT| Notif

    AI --> AIDB[("SQLite conversations.db")]
    AI -->|Vision Fallback & Chat| Gemini["Google Gemini API"]
    AI -->|Credit Deduction| User
    AI -->|Catalog Match| Catalog
```

---

## 6. System Architecture

1. **Frontend-to-Backend Communication:** All client requests go through a single Axios client ([APIConfig.ts](frontend/src/config/APIConfig.ts)) pointing to `${NEXT_PUBLIC_API_BASE_URL}/api/v1`. A request interceptor blocks unauthenticated requests to protected endpoints before network dispatch, handles single-flight refresh token rotation, and clears state on unrecoverable `401` responses.
2. **API Gateway (`8080`):** Terminates OAuth2 Resource Server JWT checks against Keycloak's JWK Set URI (`KEYCLOAK_JWK_SET_URI`), strips any client-forged `X-User-Id` / `X-User-Roles` headers, injects verified `X-User-Id` (`sub`) and normalized `ROLE_*` claims, and denies external access to `/internal/**`.
3. **Service Discovery:** Eureka (`8761`) provides registry lookup (`lb://SERVICE-NAME`) for gateway routes; internal service-to-service URLs are also configurable via environment variables (`BOOKING_SERVICE_URL`, `USER_SERVICE_URL`, `CATALOG_SERVICE_URL`, `AI_SERVICE_URL`).
4. **Apache Kafka Event Bus (`9092`):** Configured with idempotent producers (`acks=all`, `enable.idempotence=true`), `DefaultErrorHandler` retries with `DeadLetterPublishingRecoverer` routing failures to `<topic>.DLT`, and PostgreSQL deduplication (`ProcessedKafkaEvent` / `ProcessedEvent`):
   - `servicehub.booking.events`: `BookingCreated`, `BookingConfirmed`, `JobAccepted`, `JobCompleted`, `BookingCancelled`, `BookingRejected`, `ProviderOnTheWay`, `ProviderArrived`, `ServiceStarted`
   - `servicehub.location.events`: `ProviderAssigned`
   - `servicehub.payment.events`: `PaymentInitiated`, `PaymentSuccessful`, `PaymentFailed`, `RefundInitiated`, `RefundCompleted`
   - `servicehub.notification.events`: `NotificationRequested`
5. **Redis (`6379`):** Used for catalog cache-aside (`servicehub:catalog:*`, 600s TTL with immediate admin eviction), live provider coordinate snapshots (`servicehub:provider:location:{id}`, 300s TTL), distributed matching/payment locks (`servicehub:lock:*`), and booking/payment rate limiting. All services fall back to PostgreSQL gracefully with `[REDIS FALLBACK]` logging when Redis is unavailable.
6. **AI Integration:** `ai-service` processes image uploads through local PyTorch CNN inference, evaluates confidence thresholds, calls LangChain / Gemini only when needed, looks up live catalog entries, deducts user AI credits in `user-service`, and persists chat threads in SQLite.
7. **Location Matching:** Uses browser `enableHighAccuracy: true` GPS + Nominatim reverse geocoding, stores coordinates on customer `Address` and `Booking`, and filters online/available providers by fresh coordinates, service coverage radius (including `00000000-0000-0000-0000-000000000000` global radius fallback), Haversine or PostGIS `ST_DWithin`, and weighted ranking score.

---

## 7. Project Directory Structure

```text
ServiceHub/
├── ai-service/                         # Python FastAPI AI Diagnostic & Chat Microservice (:8089)
│   ├── app/
│   │   ├── api/                        # deps.py (JWT/internal auth) & routes (analysis, chat, health)
│   │   ├── contracts/                  # Java Feign/client contract reference
│   │   ├── core/                       # Settings configuration
│   │   ├── exceptions/                 # Image preprocessing error handlers
│   │   ├── langchain/                  # Chains, output parsers, and prompts
│   │   ├── ml/                         # ModelLoader (MobileNetV2), inference, image preprocessing
│   │   ├── models/                     # Pydantic request/response schemas & taxonomy
│   │   └── services/                   # Recommendation router, Gemini, SQLite conversations, catalog/credit clients
│   ├── data/                           # Local SQLite database (conversations.db)
│   ├── models/service_classifier/v1/   # Trained PyTorch weights, labels.json, metadata.json
│   ├── tests/                          # Pytest AI unit & integration tests
│   ├── training/                       # Dataset preparation, training, and evaluation scripts
│   ├── Dockerfile
│   └── requirements.txt
├── backend/                            # Java Spring Boot Microservices
│   ├── service-registry/               # Eureka Server (:8761)
│   ├── api-gateway/                    # Spring Cloud Gateway MVC & JWT Resource Server (:8080)
│   ├── auth-service/                   # Keycloak auth, OTP, audit logs, system settings (:8081)
│   ├── user-service/                   # Profiles, addresses, KYC, business, AI credits (:8082)
│   ├── service-catalog/                # Categories, services, pricing, Redis cache (:8083)
│   ├── booking-service/                # Booking lifecycle, execution, Kafka producer/consumer (:8084)
│   ├── location-service/               # Matching, tracking, coverage, Haversine/PostGIS (:8085)
│   ├── notification-service/           # Kafka notification consumer, inbox, admin alerts (:8086)
│   ├── review-service/                 # Reviews, ratings, moderation (:8087)
│   ├── payment-service/                # Razorpay HMAC checkout, PDF invoices, refunds, 15% commission (:8088)
│   ├── initdb/                         # PostgreSQL multi-database creation script (create-databases.sh)
│   ├── docker-compose.yml              # Optional Postgres, Keycloak, Redis, ZooKeeper, Kafka, AI containers
│   ├── start-all.ps1 / stop-all.ps1    # Backend process orchestration helpers
│   └── .env.example                    # Backend environment template
├── frontend/                           # Next.js 16 App Router Frontend (:3000)
│   ├── src/
│   │   ├── app/                        # Public, (auth), (user), provider/, and admin/ App Router pages
│   │   ├── components/                 # Common (AuthGuard, AIServiceAssistant), Map, User, Provider, Admin UI
│   │   ├── config/                     # APIConfig.ts (Axios client + auth interceptors)
│   │   ├── hooks/                      # Auth-gated TanStack React Query hooks
│   │   ├── lib/                        # auth-session.ts, geolocation.ts, funnel-params.ts, Types.ts
│   │   ├── service/                    # API client modules + Vitest unit tests
│   │   ├── store/                      # Zustand persisted AuthStore
│   │   └── types/                      # Shared TypeScript interfaces
│   ├── .env.example
│   ├── next.config.ts
│   ├── package.json
│   └── vitest.config.ts
├── scripts/                            # Windows PowerShell setup & run scripts
│   ├── check-environment.ps1
│   ├── check-health.ps1
│   ├── start-infrastructure.ps1
│   ├── start-backend.ps1
│   ├── start-ai.ps1
│   ├── start-frontend.ps1
│   └── run-e2e-tests.ps1
├── tests/e2e/                          # Python cross-service E2E contract & workflow test suites
└── *.md                                # Implementation, Kafka/Redis, Payment, Security, and E2E guides
```

---

## 8. Installation and Setup (Windows 10/11)

### Prerequisites
- **Java JDK 21 or higher** (verified with JDK 21/23; set `JAVA_HOME`)
- **Node.js 20+ and npm** (for Next.js `16.3.8`)
- **Python 3.11+** (with `venv` and `pip`)
- **PostgreSQL 16+** locally **or** a **Neon PostgreSQL** cloud project with the 8 service databases
- **Keycloak 25.0+** (or via Docker Compose) running on port `8443` with realm `servicehub`
- **Apache Kafka** (`9092`, KRaft mode or Docker Compose) and **Redis / Memurai** (`6379`)
- **Docker Desktop** *(optional, if using `backend/docker-compose.yml`)*

Verify local toolchain availability using the repository script:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\check-environment.ps1
```

### 1. Frontend Setup

```powershell
cd frontend
copy .env.example .env.local
npm install
```

### 2. AI Service Setup

```powershell
cd ai-service
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install --upgrade pip
pip install -r requirements.txt
copy .env.example .env
```

### 3. Backend Microservices Build

Each Spring Boot service includes its own Maven Wrapper (`mvnw.cmd`). Compile and verify dependencies cleanly from any microservice folder:

```powershell
cd backend\api-gateway
.\mvnw.cmd test-compile
```

*(Repeat for `service-registry`, `auth-service`, `user-service`, `service-catalog`, `booking-service`, `location-service`, `notification-service`, `review-service`, `payment-service` as needed.)*

### 4. PostgreSQL / Infrastructure Setup

- **Option A — Docker Compose Infrastructure:**

```powershell
cd backend
docker compose up -d postgres keycloak redis zookeeper kafka
```

- **Option B — Independent Windows Installations:**
  Install and start PostgreSQL (`5432`), Keycloak (`8443`), Apache Kafka KRaft (`9092`), and Redis/Memurai (`6379`) directly as Windows services or terminals. See [KAFKA_REDIS_SETUP_GUIDE.md](KAFKA_REDIS_SETUP_GUIDE.md) and [backend/initdb/create-databases.sh](backend/initdb/create-databases.sh).

---

## 9. Environment Variables (`.env.example`)

> **Security Notice:** Never commit real passwords, API keys, client secrets, payment secrets, or live database credentials to version control. Configure these values strictly in local `.env` / `.env.local` files or cloud secret managers.

### Frontend (`frontend/.env.local`)

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:8080
```

### AI Service (`ai-service/.env`)

```env
GEMINI_API_KEY=your-gemini-api-key
GEMINI_MODEL=gemini-3.1-flash-lite
CATALOG_SERVICE_URL=http://localhost:8083
USER_SERVICE_INTERNAL_URL=http://localhost:8082
INTERNAL_SERVICE_KEY=change-this-internal-key
REQUIRE_SERVICE_AUTH=false
CNN_MODEL_DIR=models/service_classifier/v1
```

### Backend Microservices (`backend/.env` or shell environment)

```env
# PostgreSQL / Neon Database
DB_USERNAME=your_db_username
DB_PASSWORD=your_db_password

# Keycloak IAM
KEYCLOAK_BASE_URL=http://localhost:8443
KEYCLOAK_JWK_SET_URI=http://localhost:8443/realms/servicehub/protocol/openid-connect/certs
KEYCLOAK_CLIENT_ID=servicehub-app
KEYCLOAK_CLIENT_SECRET=your_keycloak_client_secret
KEYCLOAK_ADMIN_USERNAME=your_keycloak_admin
KEYCLOAK_ADMIN_PASSWORD=your_keycloak_admin_password
KEYCLOAK_CLIENT_UUID=your_keycloak_client_uuid

# Gateway CORS & Inter-Service URLs
FRONTEND_URL=http://localhost:3000,https://your-frontend-domain.vercel.app
AI_SERVICE_URL=http://localhost:8089
BOOKING_SERVICE_URL=http://localhost:8084
USER_SERVICE_URL=http://localhost:8082

# Kafka & Redis
KAFKA_ENABLED=true
KAFKA_BOOTSTRAP_SERVERS=localhost:9092
REDIS_ENABLED=true
REDIS_HOST=localhost
REDIS_PORT=6379

# Payments & Invoicing (payment-service)
PAYMENT_MODE=sandbox
PLATFORM_COMMISSION_PERCENT=15.00
RAZORPAY_KEY_ID=rzp_test_your_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
PAYMENT_WEBHOOK_SECRET=your_webhook_secret
INVOICE_COMPANY_NAME=ServiceHub Technologies
INVOICE_GST_NUMBER=
INVOICE_TAX_RATE_PERCENT=0.00

# Email, SMS & Media Storage
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USERNAME=your_smtp_email
SMTP_PASSWORD=your_smtp_app_password
TWILIO_PHONE_NUMBER=+10000000000
TWILIO_ACCOUNT_SID=your_twilio_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
CLOUDINARY_CLOUD_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_key
CLOUDINARY_API_SECRET=your_cloudinary_secret
```

---

## 10. How to Run the Project

Start services in the dependency order below (separate terminals or via `scripts/`):

### 1. Infrastructure
Ensure PostgreSQL (`5432` or Neon DB access), Keycloak (`8443`), Apache Kafka (`9092`), and Redis (`6379`) are active:

```powershell
# Optional if using Docker Compose:
powershell -ExecutionPolicy Bypass -File .\scripts\start-infrastructure.ps1
```

### 2. Service Registry (Start First)

```powershell
cd backend\service-registry
.\mvnw.cmd spring-boot:run
```

Confirm Eureka is up at `http://localhost:8761`.

### 3. API Gateway & Business Microservices

```powershell
# Automated helper (starts registry, gateway, and all 8 business microservices):
powershell -ExecutionPolicy Bypass -File .\scripts\start-backend.ps1
```

Or run individually (`api-gateway`, `auth-service`, `user-service`, `service-catalog`, `booking-service`, `location-service`, `notification-service`, `review-service`, `payment-service`) with `.\mvnw.cmd spring-boot:run`.
- `api-gateway` and all 8 business services depend on Eureka (`8761`) for discovery (`lb://...`).
- `auth-service` requires Keycloak (`8443`) for token issuance.
- `booking-service`, `location-service`, `payment-service`, and `notification-service` connect to Kafka (`9092`) cleanly with non-fatal startup if the broker starts later.

### 4. AI Microservice (`8089`)

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\start-ai.ps1
# Or manually:
cd ai-service
.\.venv\Scripts\uvicorn.exe app.main:app --host 0.0.0.0 --port 8089 --reload
```

### 5. Next.js Frontend (`3000`)

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\start-frontend.ps1
# Or manually:
cd frontend
npm run dev
```

Verify health across all components with:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\check-health.ps1
```

---

## 11. Application Workflows

### Customer Workflow
1. **Register & Login:** Sign up (`/signup`), verify OTP (`/verify-otp`), and sign in (`/login`) to receive Keycloak JWT tokens stored in Zustand `AuthStore`.
2. **Browse or AI Diagnose:** Explore public categories/services (`/home`, `/search-service`) or use the **AI Assistant** / `/request/ai-analysis` to upload a photo or describe the issue and auto-prefill booking details.
3. **Select Address & GPS:** Add a service address (`/request/select-address`) using high-accuracy browser GPS + Nominatim reverse geocoding (with manual address fallback if permission is denied).
4. **Find Nearby Providers:** Compare ranked nearby providers (`/request/providers/list`, `/request/providers/map`) plotted on OpenStreetMap from verified coordinates and coverage radius.
5. **Confirm Booking & Pay:** Select schedule slot, confirm booking (`/request/booking/confirm`), pay via Razorpay Test Mode / HMAC checkout (`/request/booking/payment`), and download the binary PDF invoice (`/request/booking/success` or `/profile`).
6. **Track & Review:** Track provider ETA/live map (`/request/booking/[id]/track`), view notifications (`/notifications`), and submit service reviews.

### Provider Workflow
1. **Login & Portal Access:** Sign in via `/login` as `PROVIDER` (protected by `AuthGuard`).
2. **Profile, KYC & Coverage:** Submit KYC documents, manage skills/pricing/holidays (`/provider/business`), configure service radius, toggle availability, and update GPS coordinates (`/provider/locationcard`).
3. **Accept & Execute Jobs:** Receive assigned requests (`/provider/request`, `/provider/jobs`), accept or reject, step through `ON_THE_WAY` $\rightarrow$ `ARRIVED` $\rightarrow$ `IN_PROGRESS` $\rightarrow$ `COMPLETED`, log materials/images (`/provider/job-execution`), and track 85% verified net earnings (`/provider/earnings`).

### Admin Workflow
1. **Admin Portal (`/admin/dashboard`):** Requires `ADMIN` role (`AuthGuard` + gateway `ROLE_ADMIN`).
2. **Governance & Operations:** Approve/reject KYC (`/admin/verification`), manage customers & providers (`/admin/customers`, `/admin/providers`), manage categories/services/pricing with automatic Redis cache eviction (`/admin/categories`, `/admin/services`, `/admin/pricing`), manage service cities/zones (`/admin/locations`), moderate flagged reviews (`/admin/complaints`), oversee bookings (`/admin/bookings`), audit 15% commissions & invoices (`/admin/revenue`), process full/partial refunds (`/admin/refunds`), and inspect alerts/audit logs/settings (`/admin/audit-logs`, `/admin/settings`).

---

## 12. API Documentation

**API Gateway Base URL:** `http://localhost:8080` (all client calls use `/api/v1/...`).

### Public Allowlist (No Token Required)
- `POST /api/v1/auth/**` (register, login, google login, refresh token, logout, verify-email, OTP, forgot/reset password)
- `GET /api/v1/categories/**` *(excluding `POST /cache-evict`)* & `GET /api/v1/services/**`
- `GET /api/v1/providers/*/reviews/**` & `GET /api/v1/providers/*/rating/**`
- `GET /api/v1/payments/config` & `POST /api/v1/payments/webhook/**` (HMAC-verified)
- `GET /api/v1/ai/health` & `GET /api/v1/ai/categories`

### Protected API Groups (JWT Required via Gateway)

| Domain | Base Path(s) | Authorization |
| :--- | :--- | :--- |
| **Customer & Provider Profiles** | `/api/v1/customers/**`, `/api/v1/providers/**`, `/api/v1/addresses/**` | Authenticated owner; `GET /customers` & `/admin/providers/**`, `/admin/kyc/**` require `ROLE_ADMIN` |
| **Catalog Mutations** | `POST/PUT/DELETE /api/v1/categories/**`, `/api/v1/services/**`, `/api/v1/categories/cache-evict` | `ROLE_ADMIN` |
| **Bookings & Execution** | `/api/v1/bookings/**`, `/api/v1/provider/bookings/**`, `/api/v1/provider/analytics/**` | Authenticated participant (customer/provider); `/api/v1/admin/bookings/**` requires `ROLE_ADMIN` |
| **Matching & Location** | `/api/v1/matching/**`, `/api/v1/providers/me/location/**`, `/coverage/**`, `/availability/**` | Authenticated user/provider; tracking validates booking participant; `/api/v1/admin/locations/**` requires `ROLE_ADMIN` |
| **Payments, Invoices & Refunds** | `/api/v1/payments/**` | Customer/provider scoped endpoints; `/admin`, `/refund`, `/refunds/admin`, `/invoices/admin`, `/commissions/admin` require `ROLE_ADMIN` |
| **Notifications & Alerts** | `/api/v1/notifications/**` | Authenticated recipient; `/api/v1/admin/alerts/**` requires `ROLE_ADMIN` |
| **Reviews & Moderation** | `/api/v1/reviews/**` | Authenticated customer; `/api/v1/admin/review-reports/**`, `/api/v1/admin/reviews/**` require `ROLE_ADMIN`/`MODERATOR` |
| **AI & Credits** | `/api/v1/ai/analyze`, `/chat`, `/conversations/**`, `/assist`, `/credits/**`, `/routing/stats` | Authenticated caller (`Bearer` JWT / `X-User-Id`) |
| **Internal Routes** | `/internal/**` | Explicitly blocked (`.denyAll()`) at public API Gateway |

### Swagger / OpenAPI URLs
- **Spring Boot Microservices** (`8081`, `8082`, `8083`, `8084`, `8085`, `8086`, `8087`):
  `http://localhost:<PORT>/swagger-ui.html` and `/v3/api-docs`
- **FastAPI AI Service** (`8089`):
  `http://localhost:8089/docs` and `http://localhost:8089/redoc`

---

## 13. Database Design

Each Spring Boot microservice owns its isolated PostgreSQL database (configured for Neon PostgreSQL or local PostgreSQL), eliminating shared-schema coupling:

| Database Name | Service | Key Entities |
| :--- | :--- | :--- |
| `service_hub_auth_db` | `auth-service` | `User`, `RefresToken`, `EmailVerification`, `PhoneVerification`, `PasswordResetToken`, `AuditLog`, `SystemSetting` |
| `service_hub_user_db` | `user-service` | `CustomerProfile`, `ProviderProfile`, `Address`, `ProviderService`, `KycDocument`, `ProviderSkill`, `ProviderPricing`, `ProviderHoliday`, `SupportTicket`, `UserAICredit`, `AICreditTransaction` |
| `service_hub_service-catalog_db` | `service-catalog` | `Category`, `CatalogService`, `ServicePricing` |
| `service_hub_booking_db` | `booking-service` | `Booking`, `BookingStatusHistory`, `BookingMaterial`, `BookingImage`, `AIAnalysis`, `ProcessedKafkaEvent` |
| `service_hub_location_db` | `location-service` | `ProviderLocation`, `ProviderServiceCoverage`, `ProviderMatch`, `City`, `Zone`, `ProcessedKafkaEvent` |
| `service_hub_notification_db` | `notification-service` | `Notification`, `NotificationDelivery`, `AdminAlert`, `ProcessedEvent` |
| `service_hub_review_db` | `review-service` | `Review`, `ReviewImage`, `ReviewReport` |
| `service_hub_payment_db` | `payment-service` | `Payment`, `PaymentTransaction`, `Invoice`, `Refund`, `Commission`, `ProviderEarning`, `ProcessedWebhookEvent` |
| `conversations.db` *(SQLite)* | `ai-service` | `conversations`, `messages` (scoped by `user_id`) |

```mermaid
erDiagram
    CustomerProfile ||--o{ Address : "owns"
    CustomerProfile ||--|| UserAICredit : "holds (500 initial)"
    UserAICredit ||--o{ AICreditTransaction : "records"
    ProviderProfile ||--o{ ProviderService : "offers"
    ProviderProfile ||--o{ KycDocument : "submits"
    ProviderProfile ||--|| ProviderLocation : "updates lat/lng"
    ProviderProfile ||--o{ ProviderServiceCoverage : "sets radiusKm"

    Category ||--o{ CatalogService : "groups"
    CatalogService ||--o| ServicePricing : "defines base/commission"

    Booking ||--o{ BookingStatusHistory : "logs transitions"
    Booking ||--o{ BookingMaterial : "tracks spares"
    Booking ||--o{ BookingImage : "stores job photos"
    Booking ||--o| AIAnalysis : "links diagnosis"
    Booking ||--o{ ProviderMatch : "ranks candidates"
    Booking ||--o| Review : "receives rating"
    Booking ||--o| Payment : "settled via"

    Payment ||--o{ PaymentTransaction : "audits"
    Payment ||--o| Invoice : "generates PDF"
    Payment ||--o{ Refund : "processes full/partial"
    Payment ||--o| Commission : "splits 15%"
    Payment ||--o| ProviderEarning : "credits 85%"
```

---

## 14. AI Integration Architecture

The Python FastAPI `ai-service` (`8089`) implements a **3-tier hybrid recommendation pipeline** ([recommendation_service.py](ai-service/app/services/recommendation_service.py)):

1. **Image Preprocessing & Validation:** Accepts JPEG, PNG, and WEBP uploads (max 15 MB), fixes orientation, resizes to `224x224`, and applies ImageNet mean/std normalization.
2. **Local CNN Classifier (`MobileNetV2`):** Loaded once at startup via singleton `ModelLoader` using weights under `ai-service/models/service_classifier/v1/` covering **12 household issue classes** (`ac_dirty_filter`, `ac_water_leak`, `carpentry_broken_door`, `cleaning_dirty_floor`, `electrical_burned_socket`, `electrical_damaged_socket`, `electrical_exposed_wire`, `electrical_overloaded_socket`, `plumbing_blocked_drain`, `plumbing_broken_pipe`, `plumbing_pipe_leak`, `plumbing_tap_leak`) with temperature scaling (`T=0.40`).
3. **Hybrid Confidence Routing:**
   - **High Confidence (`>= 0.80`):** Uses local `CNN_DIRECT` prediction immediately.
   - **Medium Confidence (`0.50` – `0.79`):** Runs `CNN_LANGCHAIN_ASSISTED` reasoning ([chains.py](ai-service/app/langchain/chains.py)) to cross-examine visual predictions against user text descriptions and detect contradictions.
   - **Low Confidence (`< 0.50`):** Falls back to `GEMINI_MULTIMODAL_FALLBACK` (`gemini-3.1-flash-lite`, configurable via `GEMINI_MODEL`).
4. **Catalog Enrichment, Credits & Persistence:** Maps predictions to live catalog services via `CatalogClient`, deducts credits in `user-service` (`25` credits per diagnosis, `10` per chat/clarification), stores multi-turn chats in SQLite, and returns structured recommendations that pre-fill the frontend booking funnel.

---

## 15. Security Architecture

- **Keycloak IAM & JWT Validation:** User credentials reside in Keycloak (`/realms/servicehub`), never as plaintext passwords in `auth-service`. `api-gateway` validates RS256 JWT signatures and expiration claims against Keycloak's JWK Set URI.
- **Gateway-Injected Identity Headers:** Client-supplied `X-User-Id` and `X-User-Roles` headers are stripped in `UserIdentityForwardingHeadersFilter` and replaced strictly from the verified JWT `sub` and role claims. `/internal/**` is blocked at the public gateway (`denyAll()`).
- **Frontend Auth & Session Enforcement:**
  - Persisted auth state (`AuthStore`) tracks hydration and validates token structure/expiration (`isValidJwtToken`).
  - `AuthGuard` prevents protected dashboards and hooks from mounting or dispatching API requests prior to verified authentication.
  - All private TanStack Query hooks require `useHasValidAuthSession()`; Axios request interceptors reject unauthenticated non-public calls before network dispatch.
- **Role-Based & Ownership Authorization:** `ROLE_ADMIN` checks protect admin controllers across `auth-service`, `user-service`, `service-catalog`, `booking-service`, `location-service`, `notification-service`, `review-service`, and `payment-service`. Ownership checks scope customer bookings, addresses, AI analyses, tracking, reviews, and invoices.
- **Payment Cryptography:** Razorpay key secrets and webhook secrets stay strictly backend-only; checkout confirmation and webhook ingestion verify constant-time `HMAC-SHA256` signatures.
- **Pending Security Hardening:** Microservice internal ports (`8081`–`8089`) should be isolated behind private/VPC networking in production so external callers cannot bypass `api-gateway`; built-in YAML fallback secrets in `backend/*/application.yml` should be overridden exclusively via deployment environment variables.

---

## 16. Testing

Verified automated suites present in the repository:

| Layer | Framework / Command | Verified Scope |
| :--- | :--- | :--- |
| **Frontend** | `cd frontend && npx tsc --noEmit && npm test && npm run build` | TypeScript compilation, 7 Vitest suites (**30 tests**: auth guards, JWT validation, API allowlist, geolocation bounds, services), and 71-route Next.js production build |
| **Backend Microservices** | `cd backend\<service> && .\mvnw.cmd test` | JUnit 5 + Spring Boot MockMvc + H2 JPA + `@EmbeddedKafka` integration tests (`api-gateway`, `booking-service`, `location-service`, `notification-service`, `payment-service`, `service-catalog`, `user-service` controller specs) |
| **AI Service & E2E Contracts** | `.\ai-service\.venv\Scripts\python.exe -m pytest ai-service/tests tests/e2e -v` | FastAPI endpoint auth/credit isolation, MobileNetV2 inference, hybrid routing, and cross-service workflow contract suites (`test_analyzer`/`test_gemini`/`test_langchain` live calls skip automatically when `GEMINI_API_KEY` is unset) |
| **Manual / API Testing** | Postman / PowerShell (`scripts\check-health.ps1`) | End-to-end API testing through `http://localhost:8080` *(no Postman collection file is committed in the repo)* |

---

## 17. Deployment Architecture

- **Frontend Hosting:** Vercel (CORS explicitly permits `https://rdm-servicehub.vercel.app` alongside configurable `FRONTEND_URL`).
- **Database Layer:** Neon Serverless PostgreSQL (`*.aws.neon.tech`) hosting all 8 isolated microservice databases with SSL required (`sslmode=require`).
- **Backend, AI & Messaging Infrastructure:** Designed to deploy as containerized or standalone Spring Boot services + Eureka + API Gateway + FastAPI Uvicorn container (`ai-service/Dockerfile`) paired with managed/independent PostgreSQL, Keycloak, Apache Kafka, and Redis instances configured via environment variables (`NEXT_PUBLIC_API_BASE_URL`, `KEYCLOAK_JWK_SET_URI`, `KAFKA_BOOTSTRAP_SERVERS`, `REDIS_HOST`, `AI_SERVICE_URL`).

---

## 18. Screenshots

> **Placeholder Notice:** No screenshot images currently exist inside the repository. Capture screenshots from the running application and place them under `docs/screenshots/` to populate this gallery.

| Screen | Planned Asset Path |
| :--- | :--- |
| **Home Page** | `![Home Page](docs/screenshots/home-page.png)` |
| **Login & Registration** | `![Login and Registration](docs/screenshots/auth-login-signup.png)` |
| **Customer Dashboard** | `![Customer Dashboard](docs/screenshots/customer-dashboard.png)` |
| **Provider Dashboard** | `![Provider Dashboard](docs/screenshots/provider-dashboard.png)` |
| **Service Listing** | `![Service Listing](docs/screenshots/service-listing.png)` |
| **AI Diagnosis** | `![AI Diagnosis](docs/screenshots/ai-diagnosis.png)` |
| **Booking Workflow** | `![Booking Workflow](docs/screenshots/booking-workflow.png)` |
| **Admin Dashboard** | `![Admin Dashboard](docs/screenshots/admin-dashboard.png)` |

---

## 19. Future Enhancements

The following improvements are planned extensions beyond the current implementation:
- **Complete Real-Time WebSocket Delivery:** Wire full Spring STOMP broker configuration (`@EnableWebSocketMessageBroker`) alongside `NotificationWebSocketService` for zero-polling push alerts and live provider GPS streaming.
- **Full Service-Directory Matching Client:** Replace fallback `DefaultProviderDirectoryClient` in `location-service` with an internal HTTP/Feign client aggregating real `user-service` offered skills and `review-service` ratings.
- **Improved AI Diagnosis Accuracy:** Expand the PyTorch CNN training dataset beyond the initial 12 problem classes and calibrate domain-specific severity scoring.
- **Live Customer-Provider Messaging:** Add real-time bidirectional booking chat alongside AI conversation threads.
- **Expanded Automated Testing & Observability:** Increase unit/integration coverage in `auth-service`, `review-service`, and `user-service` with full Testcontainers PostgreSQL/Kafka/Redis CI pipelines.

---

## 20. Known Limitations

- **WebSocket Broker Setup:** `NotificationWebSocketService` prepares `/user/queue/notifications` delivery calls, but full STOMP endpoint/broker configuration is not yet configured; notifications currently rely on persistent PostgreSQL records and polling (`refetchInterval`).
- **Provider Service Filter in Matcher:** Unless an external `ProviderDirectoryClient` implementation is configured, `DefaultProviderDirectoryClient` assumes online providers support the requested service when filtering candidates by radius.
- **Local Infrastructure Prerequisites:** Full E2E execution requires active external PostgreSQL/Neon connectivity, Keycloak (`8443`), Apache Kafka (`9092`), Redis/Memurai (`6379`, which is optional at boot due to DB fallback), and `GEMINI_API_KEY` for live Gemini fallback calls.
- **Repository Configuration Hygiene:** Default development fallback values exist in several `backend/*/application.yml` files and `.env.example`; replace all defaults with environment secrets before production deployment.
- **Legacy Helper Scripts in Root:** Utility scripts (`generate_*.py`, `rewrite_*.py`) from earlier scaffolding remain at the repository root.

---

## 21. Contributing & License

### Contributing
1. Clone the repository:
   ```powershell
   git clone <repository-url>
   cd "Service Hub - Copy"
   ```
2. Create a feature branch:
   ```powershell
   git checkout -b feature/your-feature-name
   ```
3. Implement and test your changes (`npx tsc --noEmit && npm test`, `.\mvnw.cmd test`, and `pytest`).
4. Commit with descriptive messages (never commit `.env`, `.env.local`, or secret keys) and open a Pull Request for review.

### License
No open-source `LICENSE` file is currently included in this repository. All rights remain reserved by the project authors unless a license is explicitly added.
