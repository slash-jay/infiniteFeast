# BeingInfinite - Conversation & Development Log

## Project Overview
A full-stack food ordering application with role-based access (Admin/User).

| Layer     | Tech Stack                                     |
|-----------|-------------------------------------------------|
| Backend   | Spring Boot 4.0.2, JPA, H2, JWT, Swagger       |
| Frontend  | Angular 19 (standalone), RxJS, CSS-only styling |
| Auth      | JWT with role-based guards (ADMIN / USER)       |

---

## Conversation History

### Session 1 — Initial Scaffold
- Created Spring Boot backend: models (User, FoodItem, Order, OrderItem), repositories, services, controllers, JWT auth, CORS, Swagger.
- Created Angular frontend: auth (login/register), admin (dashboard, add-food, manage-orders, analytics), user (menu, cart, order-history, order-metrics), navbar, guards, interceptor, services.
- Wired lazy-loaded routing with `authGuard` + `roleGuard`.

### Session 2 — Logging & Testing (Current)
- **Backend**: Added SLF4J logging to all controllers (AuthController, FoodItemController, OrderController), all services (UserService, FoodItemService, OrderService), JwtAuthenticationFilter, and GlobalExceptionHandler.
- **Backend**: Configured `application.properties` with log levels, file output (`logs/springapp.log`), and formatted console output.
- **Frontend**: Created `LoggerService` with leveled logging (DEBUG/INFO/WARN/ERROR), log history buffer, and environment-aware level filtering.
- **Frontend**: Replaced raw `console.log` calls with `LoggerService` in `AuthService`, `LoginComponent`, `AuthInterceptor`, `AuthGuard`, `RoleGuard`.
- **Testing**: Added backend unit tests for controllers and services using Mockito + MockMvc.
- **Testing**: Added frontend unit tests for `LoggerService`, `AuthService`, `CartService`.

---

## Architecture Overview

### Backend (Spring Boot)
```
springapp/src/main/java/com/example/springapp/
├── config/
│   ├── JwtAuthenticationFilter.java   — JWT filter (OncePerRequestFilter)
│   ├── JwtUtil.java                   — Token generation/validation
│   ├── SecurityConfig.java            — Spring Security config
│   ├── SwaggerConfig.java             — OpenAPI/Swagger config
│   └── WebConfig.java                 — CORS config
├── controller/
│   ├── AuthController.java            — POST /api/auth/register & /login
│   ├── FoodItemController.java        — CRUD /api/fooditems (admin) + GET (public)
│   └── OrderController.java           — POST/GET /api/orders, status updates
├── dto/
│   ├── AuthResponse.java, LoginRequest.java, RegisterRequest.java
│   ├── FoodItemDTO.java, OrderDTO.java, OrderItemDTO.java, OrderRequest.java
├── exception/
│   ├── GlobalExceptionHandler.java    — @RestControllerAdvice
│   └── ResourceNotFoundException.java
├── model/
│   ├── User.java, FoodItem.java, Order.java, OrderItem.java
├── repository/
│   ├── UserRepository.java, FoodItemRepository.java, OrderRepository.java
├── service/
│   ├── UserService.java, FoodItemService.java, OrderService.java
└── SpringappApplication.java
```

### Frontend (Angular)
```
angularapp/src/app/
├── components/
│   ├── admin/   — admin-dashboard, add-food-item, manage-orders, admin-analytics
│   ├── auth/    — login, register
│   ├── navbar/  — shared navbar
│   └── user/    — menu, cart, order-history, order-metrics
├── guards/      — auth.guard.ts, role.guard.ts
├── interceptors/ — auth.interceptor.ts
├── models/      — user.model.ts, food-item.model.ts, order.model.ts
├── services/    — auth.service.ts, food-item.service.ts, order.service.ts, cart.service.ts, logger.service.ts
├── environments/ — environment.ts
├── app.routes.ts, app.config.ts, app.component.ts
```

---

## API Endpoints

| Method | Endpoint                     | Auth     | Description                   |
|--------|------------------------------|----------|-------------------------------|
| POST   | /api/auth/register           | Public   | Register new user             |
| POST   | /api/auth/login              | Public   | Login, returns JWT            |
| GET    | /api/fooditems               | Public   | Get available food items      |
| GET    | /api/fooditems/all           | ADMIN    | Get all food items            |
| GET    | /api/fooditems/{id}          | Public   | Get food item by ID           |
| POST   | /api/fooditems               | ADMIN    | Create food item              |
| PUT    | /api/fooditems/{id}          | ADMIN    | Update food item              |
| DELETE | /api/fooditems/{id}          | ADMIN    | Delete food item              |
| POST   | /api/orders                  | USER     | Place new order               |
| GET    | /api/orders/my               | USER     | Get user's orders             |
| GET    | /api/orders/all              | ADMIN    | Get all orders                |
| PUT    | /api/orders/{id}/status      | ADMIN    | Update order status           |
| PUT    | /api/orders/{id}/cancel      | USER     | Cancel own order              |

---

## Logging Strategy

### Backend (SLF4J / Logback)
- **Controllers**: INFO on every request entry + completion; DEBUG for result counts.
- **Services**: INFO on mutations (create/update/delete); DEBUG on reads; WARN on authorization/validation failures; ERROR on not-found during writes.
- **JwtAuthenticationFilter**: DEBUG for authenticated requests; TRACE for unauthenticated; WARN for invalid tokens.
- **GlobalExceptionHandler**: WARN for client errors (400/401/404); ERROR for unexpected RuntimeExceptions.
- **Output**: Console (pattern with timestamp/thread/level/logger) + file (`logs/springapp.log`).

### Frontend (LoggerService)
- **Levels**: DEBUG, INFO, WARN, ERROR — filtered by environment (DEV=DEBUG, PROD=WARN).
- **History**: Keeps last 200 log entries in memory for debugging.
- **Usage**: AuthService, LoginComponent, AuthInterceptor, AuthGuard, RoleGuard.
