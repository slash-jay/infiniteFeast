# Changelog — BeingInfinite

All notable changes to this project are documented here.

## [0.2.0] - 2026-02-06

### Added — Logging
- **Backend**: SLF4J logging in `AuthController`, `FoodItemController`, `OrderController`.
- **Backend**: SLF4J logging in `UserService`, `FoodItemService`, `OrderService`.
- **Backend**: SLF4J logging in `JwtAuthenticationFilter` for auth flow tracing.
- **Backend**: SLF4J logging in `GlobalExceptionHandler` for all exception types.
- **Backend**: Logging config in `application.properties` (console + file output).
- **Frontend**: Created `LoggerService` with leveled logging and in-memory history.
- **Frontend**: Replaced raw `console.log` in `AuthService`, `LoginComponent`, `AuthInterceptor`, `AuthGuard`, `RoleGuard` with `LoggerService`.

### Added — Project Tracking
- `docs/CONVERSATION_LOG.md` — full conversation history & architecture overview.
- `docs/CHANGELOG.md` — this file.
- `docs/TESTING.md` — test strategy & coverage notes.

### Added — Unit Tests
- **Backend**: `AuthControllerTest` — register/login endpoint tests with MockMvc.
- **Backend**: `FoodItemControllerTest` — CRUD endpoint tests with MockMvc.
- **Backend**: `FoodItemServiceTest` — service-level tests with Mockito.
- **Backend**: `OrderServiceTest` — service-level tests with Mockito.
- **Frontend**: `LoggerService` spec — level filtering, history management.
- **Frontend**: `AuthService` spec — login, register, logout, token management.
- **Frontend**: `CartService` spec — add, remove, update quantity, clear.

## [0.1.0] - 2026-02-06

### Added — Initial Build
- Spring Boot backend with JWT authentication, role-based authorization.
- Models: User, FoodItem, Order, OrderItem.
- REST controllers for Auth, FoodItems, Orders.
- Angular frontend with standalone components.
- Role-based routing (Admin vs User).
- Admin: dashboard, add food, manage orders, analytics.
- User: menu browsing, cart, order history, order metrics.
- Swagger/OpenAPI documentation.
- H2 in-memory database.
