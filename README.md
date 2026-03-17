# 🚗 DriveEase - Car Rental System

A full-stack car rental web application built with **Spring Boot** and **React**.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Tailwind CSS 3, React Router 6, Axios |
| Backend | Spring Boot 3.4.3, Spring Data JPA, Spring Security |
| Database | MySQL 8+ |
| Auth | JWT (jjwt), BCrypt |

## Project Structure

```
Car_rental_system/
├── car-rental-backend/        # Spring Boot REST API
│   └── src/main/java/com/carrental/
│       ├── config/            # Security, JWT, CORS, DataInitializer
│       ├── controller/        # REST Controllers
│       ├── dto/               # Data Transfer Objects
│       ├── model/             # JPA Entities
│       ├── repository/        # Spring Data Repositories
│       └── service/           # Business Logic
├── car-rental-frontend/       # React Application
│   └── src/
│       ├── components/        # Navbar, Footer, VehicleCard, SearchBar
│       ├── context/           # AuthContext
│       ├── pages/             # All page components
│       └── services/          # API service wrappers
└── README.md
```

## Getting Started

### Prerequisites
- Java 21+ (JDK)
- Maven 3.8+
- Node.js 18+
- MySQL 8+

### 1. Database Setup
```sql
CREATE DATABASE car_rental_system;
```

### 2. Backend Setup
```bash
cd car-rental-backend
mvn spring-boot:run
```
- Runs on `http://localhost:8080`
- Auto-creates tables via JPA
- Seeds admin user and sample vehicles

### 3. Frontend Setup
```bash
cd car-rental-frontend
npm install
npm run dev
```
- Runs on `http://localhost:5173`
- API calls proxied to backend

## Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@carrental.com | admin123 |
| Customer | customer@example.com | customer123 |

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | Public | Register user |
| POST | `/api/auth/login` | Public | Login |
| GET | `/api/vehicles` | Public | List vehicles |
| GET | `/api/vehicles/{id}` | Public | Vehicle details |
| POST | `/api/vehicles` | Admin | Add vehicle |
| PUT | `/api/vehicles/{id}` | Admin | Update vehicle |
| DELETE | `/api/vehicles/{id}` | Admin | Delete vehicle |
| GET | `/api/vehicles/available` | Public | Search available |
| POST | `/api/bookings` | Auth | Create booking |
| GET | `/api/bookings` | Auth | List bookings |
| PUT | `/api/bookings/{id}/cancel` | Auth | Cancel booking |
| POST | `/api/payments` | Auth | Process payment |
| GET | `/api/dashboard/stats` | Admin | Dashboard stats |
| GET | `/api/customers` | Admin | List customers |

## Features

- ✅ JWT Authentication with role-based access
- ✅ Vehicle CRUD with search & filters
- ✅ Multi-step booking flow with extras
- ✅ Tiered pricing (daily/weekly/monthly discounts)
- ✅ Real-time availability checking
- ✅ Double-booking prevention
- ✅ Admin dashboard with analytics
- ✅ Payment processing
- ✅ Responsive glassmorphism UI
- ✅ Dark theme with animations
