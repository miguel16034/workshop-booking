# Mhusas · Workshop Booking

Full-stack web app for a creative café that runs ceramics, painting and crafts workshops. Customers browse upcoming workshops and book a seat; the café manages workshops and bookings from an admin panel.

Built as the Applied Knowledge Activity (ACA) for the **Web Development** course at CUN.

## Features

- Workshop catalog with category filters and live seat availability
- Booking form with client-side validation and personal-data consent (Colombian Law 1581 of 2012)
- **Business rule:** a booking can never exceed a workshop's remaining seats (checked inside a database transaction)
- Admin panel to create, edit and delete workshops and to review or cancel bookings
- REST API with full CRUD on two related entities, input validation and consistent HTTP status codes
- Automated tests (Jest + Supertest) and a Postman collection with assertions

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React, Vite, React Router, Tailwind CSS |
| Backend | Node.js, Express 5 |
| Database | SQLite with Prisma ORM (migrations + seed) |
| Testing | Jest, Supertest, Postman |

## Architecture

```mermaid
flowchart LR
    U[Browser] -->|HTTP| FE[React SPA<br/>Vite · port 5173]
    FE -->|fetch JSON<br/>services/api.js| API[Express REST API<br/>port 3000]
    subgraph Backend
        API --> R[Routes] --> C[Controllers] --> S[Services] --> V[Validators]
        S --> P[Prisma Client<br/>singleton]
    end
    P --> DB[(SQLite)]
```

Each backend layer has a single responsibility: **routes** map URLs, **controllers** translate between HTTP and the business logic, **services** apply the business rules, **validators** check input, and a single shared **Prisma client** talks to the database. A central error handler turns any `HttpError` into the right status code.

## Data model

```mermaid
erDiagram
    WORKSHOP ||--o{ BOOKING : has
    WORKSHOP {
        int id PK
        string name
        string description
        string category
        int price
        datetime date
        int capacity
        datetime createdAt
        datetime updatedAt
    }
    BOOKING {
        int id PK
        int workshopId FK
        string customerName
        string email
        string phone
        int seats
        boolean dataConsent
        datetime createdAt
    }
```

A workshop has many bookings. Deleting a workshop deletes its bookings (`onDelete: Cascade`). Available seats = `capacity` minus the sum of `seats` across its bookings.

## Getting started

Requirements: Node.js 20 or later.

### Backend

```bash
cd backend
npm install
echo DATABASE_URL="file:./dev.db" > .env
npx prisma migrate dev
npx prisma db seed
npm run dev
```

The API runs at `http://localhost:3000`.

### Frontend

```bash
cd frontend
npm install
echo VITE_API_URL=http://localhost:3000/api > .env
npm run dev
```

The app runs at `http://localhost:5173`.

## API endpoints

Base URL: `http://localhost:3000/api`

| Method | Endpoint | Description | Success | Errors |
| --- | --- | --- | --- | --- |
| GET | `/health` | Health check | 200 | |
| GET | `/workshops` | List workshops with booked and available seats | 200 | |
| GET | `/workshops/:id` | Get one workshop with its bookings | 200 | 400, 404 |
| POST | `/workshops` | Create a workshop | 201 | 400 |
| PUT | `/workshops/:id` | Update a workshop (capacity can't drop below booked seats) | 200 | 400, 404 |
| DELETE | `/workshops/:id` | Delete a workshop and its bookings | 204 | 400, 404 |
| GET | `/bookings` | List bookings (optional `?workshopId=`) | 200 | 400 |
| GET | `/bookings/:id` | Get one booking | 200 | 400, 404 |
| POST | `/bookings` | Create a booking (checks seat capacity) | 201 | 400, 404 |
| PUT | `/bookings/:id` | Update a booking (re-checks capacity) | 200 | 400, 404 |
| DELETE | `/bookings/:id` | Cancel a booking | 204 | 400, 404 |

Unexpected errors return `500` without exposing internal details. Error responses follow this shape:

```json
{
  "error": "Invalid workshop data",
  "details": ["name must be at least 3 characters"]
}
```

## Testing

```bash
cd backend
npm test
```

- **Jest + Supertest:** 10 automated tests covering successful requests, validation errors, 404s and the seat capacity rule. Tests run against a separate `test.db` that is rebuilt from the migrations on every run.
- **Postman:** `backend/postman/workshop-booking.postman_collection.json` contains 13 chained requests with 23 assertions on status codes and JSON structure. Import it and run it with the Collection Runner.

## Project structure

```
workshop-booking/
├── backend/
│   ├── prisma/          # schema, migrations, seed
│   ├── postman/         # Postman collection
│   ├── src/
│   │   ├── controllers/
│   │   ├── lib/         # Prisma client (singleton)
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/       # HttpError, parseId
│   │   ├── validators/
│   │   ├── app.js
│   │   └── server.js
│   └── tests/
└── frontend/
    └── src/
        ├── components/
        ├── pages/
        ├── services/    # API client
        ├── utils/
        ├── App.jsx
        └── config.js    # business name
```

## Author

**Miguel Angel Ordoñez Torres** · [LinkedIn](https://www.linkedin.com/in/miguelordonezt)
