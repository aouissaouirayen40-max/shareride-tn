# 🚗 ShareRide TN — Backend API

REST API for a carpooling application built with **Bun + Elysia + MongoDB**.

---

## 📁 Project Structure

```
shareride-tn/
├── src/
│   ├── index.ts                    # Entry point
│   ├── db/
│   │   └── connection.ts           # MongoDB connection
│   ├── models/
│   │   ├── user.model.ts           # User schema
│   │   ├── trip.model.ts           # Trip schema
│   │   ├── reservation.model.ts    # Reservation schema
│   │   └── review.model.ts         # Review schema
│   ├── services/
│   │   ├── user.service.ts         # User business logic
│   │   ├── trip.service.ts         # Trip business logic
│   │   ├── reservation.service.ts  # Reservation business logic
│   │   └── review.service.ts       # Review business logic
│   ├── routes/
│   │   ├── user.routes.ts          # User endpoints
│   │   ├── trip.routes.ts          # Trip endpoints
│   │   ├── reservation.routes.ts   # Reservation endpoints
│   │   └── review.routes.ts        # Review endpoints
│   └── middlewares/
│       └── auth.middleware.ts      # JWT authentication
├── ShareRide-TN.postman_collection.json
├── .env.example
└── package.json
```

---

## 🚀 Getting Started

### Prerequisites
- [Bun](https://bun.sh) installed
- MongoDB running locally or a MongoDB Atlas URI

### Installation

```bash
# Install dependencies
bun install

# Copy environment file and configure it
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret

# Start in development mode (auto-reload)
bun run dev

# Start in production
bun run start
```

The server starts at `http://localhost:3000`

---

## 🔑 Authentication

Protected routes require a **Bearer token** in the `Authorization` header:

```
Authorization: Bearer <your_jwt_token>
```

Tokens are returned on `/register` and `/login`.

---

## 📋 API Endpoints

### Users
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/api/users/register` | ❌ | Register a new user |
| POST | `/api/users/login` | ❌ | Login |
| GET | `/api/users/me` | ✅ | Get my profile |
| GET | `/api/users/:id` | ✅ | Get any user's profile |

### Trips
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/api/trips` | ✅ | Create a trip |
| GET | `/api/trips` | ❌ | List all active trips |
| GET | `/api/trips/search` | ❌ | Search trips (query: departureCity, arrivalCity, date) |
| GET | `/api/trips/:id` | ❌ | Get trip details |

### Reservations
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/api/reservations` | ✅ | Book a seat |
| GET | `/api/reservations/mine` | ✅ | My reservations (passenger) |
| GET | `/api/reservations/trip/:tripId` | ✅ | Reservations for my trip (driver) |
| PATCH | `/api/reservations/:id/status` | ✅ | Accept or refuse a reservation |

### Reviews
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/api/reviews` | ✅ | Submit a review |
| GET | `/api/reviews/user/:userId` | ❌ | Get reviews for a user |

---

## 🧪 Testing with Postman

1. Import `ShareRide-TN.postman_collection.json` into Postman
2. The collection uses variables (`{{token}}`, `{{tripId}}`, etc.)
3. **Start by running "Login"** — it auto-saves the token to collection variables
4. All subsequent requests will use the saved token automatically

### Recommended test flow:
1. `POST /register` — Create user A (driver)
2. `POST /login` — Login as user A → token saved
3. `POST /trips` — Create a trip
4. `POST /register` + `POST /login` — Create & login as user B (passenger)
5. `POST /reservations` — Book a seat on the trip
6. Login back as user A (driver)
7. `PATCH /reservations/:id/status` — Accept or refuse the reservation
8. `POST /reviews` — Leave a review

---

## 🗃️ MongoDB Schemas

### users
```
_id, name, email (unique), password (hashed), phone, createdAt, updatedAt
```

### trips
```
_id, driver (ref: User), departureCity, arrivalCity, date, time,
price, totalSeats, availableSeats, description, status, createdAt, updatedAt
```

### reservations
```
_id, trip (ref: Trip), passenger (ref: User), seatsBooked,
status (pending|accepted|refused|cancelled), message, createdAt, updatedAt
```

### reviews
```
_id, trip (ref: Trip), reviewer (ref: User), reviewee (ref: User),
rating (1-5), comment, createdAt, updatedAt
```

---

## ⚙️ Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `3000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/shareride_tn` |
| `JWT_SECRET` | Secret key for JWT signing | *(must be set)* |
| `JWT_EXPIRES_IN` | Token expiry duration | `7d` |