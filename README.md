

# Multi-Store Order Management System

## Overview

This project is a Full Stack Multi-Store Order Management System developed as part of the TMBill Full Stack Developer Assessment.

The application allows multiple stores to manage customer orders, track order status updates, receive real-time notifications, perform analytical reporting, and archive historical order data.

The system is built using a scalable architecture with Next.js, Node.js, Express, Prisma ORM, PostgreSQL, Socket.IO, and TypeScript.

---

## Features

### Order Management

* Create orders for multiple stores
* View store-specific orders
* Paginated order listing
* Update order status
* Order lifecycle management:

  * PLACED
  * PREPARING
  * COMPLETED

### Real-Time Updates

* Socket.IO based WebSocket communication
* Store-specific room subscriptions
* Instant order creation updates
* Instant order status updates
* Automatic reconnection handling
* Live dashboard synchronization without page refresh

### Analytics

* Orders Per Day
* Revenue Per Store
* Top Selling Items
* Database-side aggregations for optimized performance

### Data Archival

* Separate archive table for historical orders
* Transactional archival process
* Moves orders older than 30 days into archive storage
* Preserves analytical reporting across active and archived datasets

### Security

* Helmet security headers
* CORS protection
* Rate limiting
* Zod schema validation
* Centralized error handling

---

## Technology Stack

### Frontend

* Next.js (App Router)
* React
* TypeScript
* TanStack Query
* Zustand
* Socket.IO Client
* Lucide React Icons
* Custom CSS

### Backend

* Node.js
* Express.js
* TypeScript
* Prisma ORM
* Socket.IO
* Zod Validation

### Database

* PostgreSQL

### Documentation

* Swagger/OpenAPI

### Containerization

* Docker
* Docker Compose

---

## Architecture

### Frontend

```text
frontend/
│
├── src/
│   ├── app/
│   ├── components/
│   ├── hooks/
│   ├── lib/
│   ├── store/
│   └── types/
```

### Backend

```text
backend/
│
├── prisma/
├── src/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── sockets/
│   ├── utils/
│   └── validators/
```

---

## Database Design

### Orders Table

| Field        | Type     |
| ------------ | -------- |
| id           | UUID     |
| store_id     | String   |
| total_amount | Decimal  |
| status       | Enum     |
| created_at   | DateTime |

### Order Items Table

| Field    | Type    |
| -------- | ------- |
| id       | UUID    |
| order_id | UUID    |
| item_id  | String  |
| qty      | Integer |

### Orders Archive Table

| Field        | Type        |
| ------------ | ----------- |
| id           | UUID        |
| store_id     | String      |
| total_amount | Decimal     |
| status       | String      |
| items        | JSON String |
| created_at   | DateTime    |

### Database Indexes

Indexes are applied on:

```sql
store_id
created_at
```

These indexes improve:

* Store filtering
* Pagination performance
* Analytics queries
* Archival operations

---

## API Endpoints

### Create Order

```http
POST /api/orders
```

Request:

```json
{
  "store_id": "store_A",
  "items": [
    {
      "item_id": "item_1",
      "qty": 2
    }
  ]
}
```

---

### Get Orders

```http
GET /api/orders?store_id=store_A&page=1&limit=5
```

Returns paginated orders for a store.

---

### Update Order Status

```http
PATCH /api/orders/:id/status
```

Request:

```json
{
  "status": "PREPARING"
}
```

---

### Archive Old Orders

```http
POST /api/archive-old-orders
```

Moves orders older than 30 days to the archive table using a database transaction.

---

### Analytics APIs

#### Orders Per Day

```http
GET /api/analytics/orders-per-day
```

#### Revenue Per Store

```http
GET /api/analytics/revenue-per-store
```

#### Top Selling Items

```http
GET /api/analytics/top-items
```

---

## Real-Time Events

### Join Store Room

Event:

```javascript
join_store
```

Payload:

```javascript
store_A
```

---

### Order Created

Event:

```javascript
ORDER_CREATED
```

Triggered whenever a new order is created.

---

### Order Updated

Event:

```javascript
ORDER_UPDATED
```

Triggered whenever an order status changes.

---

## Running Locally

### Backend

```bash
cd backend

npm install

npx prisma migrate dev

npm run seed

npm run dev
```

Backend runs on:

```text
http://localhost:5000
```

Swagger documentation:

```text
http://localhost:5000/api-docs
```

---

### Frontend

```bash
cd frontend

npm install

npm run dev
```

Frontend runs on:

```text
http://localhost:3000
```

---

## Docker Setup

### Build and Start

```bash
docker compose up --build
```

Services:

| Service    | Port |
| ---------- | ---- |
| PostgreSQL | 5432 |
| Backend    | 5000 |
| Frontend   | 3000 |

---

## Testing Checklist

### Order Creation

* Create order from UI
* Validate order insertion
* Verify WebSocket event emission

### Order Listing

* Filter orders by store
* Verify pagination

### Status Updates

* Update PLACED → PREPARING
* Update PREPARING → COMPLETED
* Verify live updates

### Real-Time Notifications

* New orders appear instantly
* Status changes update without refresh
* Store-based event filtering works correctly

### Analytics

* Orders per day report
* Revenue per store report
* Top selling items report

### Archival

* Archive orders older than 30 days
* Verify records move to archive table
* Verify analytics include archived data

---

## Performance Considerations

* Indexed database queries
* Paginated API responses
* Database-level aggregation queries
* Eager loading using Prisma relations
* Store-specific WebSocket rooms
* Optimistic UI updates with React Query
* Zustand-based lightweight global state management

---

## Assumptions

* Store IDs are predefined for demonstration purposes.
* Product catalog is maintained in application constants.
* Order status progression follows:

```text
PLACED → PREPARING → COMPLETED
```

* Orders older than 30 days are eligible for archival.

---

## Future Improvements

* Authentication and authorization
* Role-based access control
* Dynamic inventory management
* Order search and filtering
* Dashboard charts and visualizations
* Deployment on AWS or Kubernetes
* Automated testing pipeline





