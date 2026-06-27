# Ease Commerce — Courier Integration Service

A Node.js/Express REST API that provides a **unified interface** for dispatching, tracking, and cancelling shipments across multiple courier partners. New couriers can be plugged in without touching any existing code.

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Setup Steps](#setup-steps)
3. [Environment Variables](#environment-variables)
4. [How to Run](#how-to-run)
5. [API Reference](#api-reference)
6. [How to Test](#how-to-test)
7. [How to Add a New Courier](#how-to-add-a-new-courier)

---

## Prerequisites

| Tool | Minimum Version |
|------|----------------|
| Node.js | 18.x |
| pnpm | 11.7.x |
| PostgreSQL | 14.x |

> **Note:** The project enforces `pnpm` as its package manager. If pnpm is not installed globally, Node.js will download it automatically on first use (`devEngines.onFail = "download"`).

---

## Setup Steps

### 1. Clone the repository

```bash
git clone <repo-url>
cd "Ease Commerce"
```

### 2. Install dependencies

```bash
pnpm install
```

### 3. Configure environment variables

Create a `.env` file at the project root (see the full table below):

```bash
cp .env.example .env   # or create .env manually
```

### 4. Create and migrate the database

```bash
# Create the PostgreSQL database
pnpm run db:create

# Run all pending migrations
pnpm run db:migrate
```

### 5. (Optional) Seed the database

```bash
pnpm run db:seed
```

---

## Environment Variables

| Variable | Description | Example |
|---|---|---|
| `NODE_ENV` | Runtime environment (`development` / `production` / `test`) | `development` |
| `PORT` | HTTP port the server listens on | `5000` |
| `DB_HOST` | PostgreSQL host | `localhost` |
| `DB_PORT` | PostgreSQL port | `5432` |
| `DB_NAME` | Database name | `Ease-Commerce` |
| `DB_USER` | Database username | `postgres` |
| `DB_PASSWORD` | Database password | `your_password` |
| `CORS_ORIGIN` | Allowed CORS origin *(optional, defaults to `*`)* | `https://yourfrontend.com` |
| `URBANEBOLT_BASE_URL` | UrbaneBolt API base URL | `https://uat.urbanebolt.in/api/v1/services` |
| `URBANEBOLT_TOKEN` | UrbaneBolt Bearer token | `zV2QVr...` |
| `URBANEBOLT_CSRF_TOKEN` | CSRF token *(required for bulk & cancel endpoints)* | `tK8oyH...` |
| `URBANEBOLT_SESSION_ID` | Session ID *(required for bulk & cancel endpoints)* | `21bjwn...` |

> **Security:** Never commit `.env` to version control. It is already listed in `.gitignore`.

---

## How to Run

### Development (with auto-reload via nodemon)

```bash
pnpm run dev
```

The server starts on `http://localhost:<PORT>` (default `5000`).

### Health check

```bash
curl http://localhost:5000/health
# { "success": true, "message": "Server is healthy" }
```

### Database helper scripts

| Script | Command |
|--------|---------|
| Run all migrations | `pnpm run db:migrate` |
| Undo last migration | `pnpm run db:migrate:undo` |
| Undo all migrations | `pnpm run db:migrate:undo:all` |
| Check migration status | `pnpm run db:migrate:status` |
| Run seeders | `pnpm run db:seed` |
| Undo seeders | `pnpm run db:seed:undo` |
| Drop database | `pnpm run db:drop` |

---

## API Reference

All order routes are prefixed with `/api/v1/order`.

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/health` | Server health check |
| `POST` | `/api/v1/order` | Create a single shipment order |
| `POST` | `/api/v1/order/bulk` | Bulk-create shipment orders (max 100) |
| `GET` | `/api/v1/order/:awb/track/:courier_partner` | Track a shipment by AWB number |
| `POST` | `/api/v1/order/:awb/cancel/:courier_partner` | Cancel a shipment by AWB number |

### Request Body — Create / Bulk Create

```json
{
  "courier_partner": "urbanebolt",
  "customerCode": "CUST001",
  "orderNumber": "ORD-2026-001",
  "declaredValue": 500,
  "collectableValue": 500,
  "serviceType": "EXPRESS",
  "payMode": "PREPAID",
  "invoiceNumber": "INV-001",
  "invoiceDate": "2026-06-27",
  "invoiceValue": 500,
  "itemDescription": "Electronics",
  "itemQuantity": 1,
  "weight": 0.5,
  "length": 20,
  "breadth": 15,
  "height": 10,
  "pieces": 1,
  "rtnName": "Return Store",   "rtnMobile": "9999999999", "rtnEmail": "return@store.com",
  "rtnAddress": "123 Warehouse Rd", "rtnCity": "Mumbai",   "rtnState": "Maharashtra",
  "rtnCountry": "India",       "rtnPincode": "400001",    "rtnAddressType": "WAREHOUSE",
  "shprName": "Shipper Name",  "shprMobile": "8888888888","shprEmail": "ship@store.com",
  "shprAddress": "456 Ship Ave","shprCity": "Delhi",       "shprState": "Delhi",
  "shprCountry": "India",      "shprPincode": "110001",   "shprAddressType": "OFFICE",
  "consName": "Customer Name", "consMobile": "7777777777","consEmail": "cust@email.com",
  "consAddress": "789 Cust St","consCity": "Bangalore",   "consState": "Karnataka",
  "consCountry": "India",      "consPincode": "560001",   "consAddressType": "HOME"
}
```

For **bulk create**, wrap the array inside:
```json
{ "courier_partner": "urbanebolt", "orders": [ {...}, {...} ] }
```

### Unified Response Envelope

```json
{
  "success": true,
  "message": "Order created successfully",
  "data": { ... },
  "error": null
}
```

---

## How to Test

### Manual Testing with curl

**Create an order:**
```bash
curl -X POST http://localhost:5000/api/v1/order \
  -H "Content-Type: application/json" \
  -d @payload.json
```

**Track a shipment:**
```bash
curl http://localhost:5000/api/v1/order/AWB123456/track/urbanebolt
```

**Cancel a shipment:**
```bash
curl -X POST http://localhost:5000/api/v1/order/AWB123456/cancel/urbanebolt
```

**Bulk create orders:**
```bash
curl -X POST http://localhost:5000/api/v1/order/bulk \
  -H "Content-Type: application/json" \
  -d '{ "courier_partner": "urbanebolt", "orders": [ {...}, {...} ] }'
```

### Manual Testing with Postman / Insomnia

Import the base URL `http://localhost:5000` and call the endpoints listed in the API Reference section above.

### Automated Tests

Unit/integration tests live in `src/test/`. Once a test runner (e.g., Jest) is configured:

```bash
pnpm test
```

### Rate Limiting

The API enforces **100 requests per 15-minute window** per IP. Exceeding this returns `HTTP 429 Too Many Requests`.

---

## How to Add a New Courier

The system uses a **Factory + Strategy pattern** — `courierFactory.js` auto-discovers any sub-folder inside `src/courierPartners/` at startup. Adding a new courier requires **zero changes** to any existing file.

### Step 1 — Create a folder

```
src/courierPartners/
└── <courier_name>/        ← lowercase folder name (e.g., "delhivery", "bluedart")
    ├── index.js           ← required: public interface
    ├── client.js          ← required: HTTP client
    ├── mapper.js          ← required: payload transformer
    └── auth.js            ← optional: token refresh logic
```

### Step 2 — Implement `index.js` (the courier interface)

Export the four standard operations. The executor calls them by name.

```js
// src/courierPartners/delhivery/index.js
const client = require("./client");
const mapper = require("./mapper");

module.exports = {
    async createOrder(order) {
        const payload = mapper.createOrder(order);
        const { data } = await client.createOrder(payload);
        return data;
    },
    async bulkCreateOrders(orders) {
        const payload = mapper.bulkCreateOrders(orders);
        const { data } = await client.bulkCreateOrders(payload);
        return data;
    },
    async trackOrder(awb) {
        const { data } = await client.trackOrder(awb);
        return data;
    },
    async cancelOrder(awb) {
        const { data } = await client.cancelOrder(awb);
        return data;
    },
};
```

### Step 3 — Implement `client.js` (HTTP client)

```js
// src/courierPartners/delhivery/client.js
const axios = require("axios");
const AppError = require("../../utils/AppError");

const api = axios.create({
    baseURL: process.env.DELHIVERY_BASE_URL,
    timeout: 10000,
});

api.interceptors.request.use((config) => {
    config.headers.Authorization = `Token ${process.env.DELHIVERY_TOKEN}`;
    config.headers["Content-Type"] = "application/json";
    return config;
});

const handleError = (error) => {
    throw new AppError(
        "DELHIVERY_API_ERROR",
        error.response?.status || 500,
        error.response?.data || error.message
    );
};

module.exports = {
    async createOrder(payload) {
        try { return await api.post("/waybill/", payload); }
        catch (err) { handleError(err); }
    },
    async trackOrder(awb) {
        try { return await api.get(`/track/?waybill=${awb}`); }
        catch (err) { handleError(err); }
    },
    async cancelOrder(awb) {
        try { return await api.post(`/cancel/`, { waybill: awb }); }
        catch (err) { handleError(err); }
    },
    async bulkCreateOrders(payload) {
        try { return await api.post("/bulk-waybill/", payload); }
        catch (err) { handleError(err); }
    },
};
```

### Step 4 — Implement `mapper.js` (payload translator)

Translate the **internal unified schema** (see `src/validations/order.validation.js`) into the courier's expected format.

```js
// src/courierPartners/delhivery/mapper.js
module.exports = {
    createOrder(order) {
        return {
            client_order_id: order.orderNumber,
            declared_value:  order.declaredValue,
            payment_mode:    order.payMode === "COD" ? "COD" : "Pre-paid",
            // ... map all required Delhivery fields
        };
    },
    bulkCreateOrders(orders) {
        if (!Array.isArray(orders)) throw new Error("Orders must be an array");
        return orders.map(o => this.createOrder(o));
    },
};
```

### Step 5 — Add environment variables

```env
# .env
DELHIVERY_BASE_URL=https://track.delhivery.com/api
DELHIVERY_TOKEN=your_api_token_here
```

### Step 6 — Done. No other files change.

The factory auto-registers the new courier. Callers pass `"courier_partner": "delhivery"` in the request body and everything routes correctly.

```
✅ No changes needed in: routes, controller, service, executor, or factory
```

---

## Project Structure

```
Ease Commerce/
├── src/
│   ├── app.js                         # Express app (middleware, rate-limit, routes)
│   ├── index.js                       # HTTP server entry point
│   ├── courierPartners/
│   │   ├── core/
│   │   │   ├── courierFactory.js      # Auto-discovers & registers courier folders
│   │   │   ├── courierExecutor.js     # Dispatches operations with retry + error norm.
│   │   │   └── retryHandler.js        # Exponential-backoff retry (3 attempts)
│   │   └── urbanebolt/                # UrbaneBolt integration
│   │       ├── index.js               # Public interface
│   │       ├── client.js              # Axios HTTP client
│   │       ├── mapper.js              # Payload transformer
│   │       └── auth.js                # Token refresh stub
│   ├── controllers/
│   │   └── order.controller.js
│   ├── services/
│   │   └── order.service.js
│   ├── routers/
│   │   ├── index.js
│   │   └── order.routes.js
│   ├── validations/
│   │   └── order.validation.js        # Joi schema (source-of-truth for order shape)
│   ├── middleware/
│   │   ├── asyncHandler.js
│   │   ├── errorHandler.js
│   │   ├── logger.js
│   │   └── validate.js
│   ├── database/
│   │   ├── config/db.config.js
│   │   ├── migrations/
│   │   ├── models/
│   │   └── seeders/
│   └── utils/
│       ├── AppError.js
│       ├── logger.js
│       └── response.js
├── .env                               # ← create this (never commit)
├── .sequelizerc                       # Sequelize CLI path overrides
└── package.json
```
