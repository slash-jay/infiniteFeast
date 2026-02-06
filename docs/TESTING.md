# Testing Strategy — BeingInfinite

## Backend Testing (JUnit 5 + Mockito + MockMvc)

### Controller Tests
| Test Class              | What it covers                                       |
|-------------------------|------------------------------------------------------|
| `AuthControllerTest`    | POST /register, POST /login — success & error flows  |
| `FoodItemControllerTest`| GET /, GET /all, GET /{id}, POST, PUT, DELETE         |

### Service Tests
| Test Class              | What it covers                                        |
|-------------------------|-------------------------------------------------------|
| `FoodItemServiceTest`   | CRUD operations, not-found handling, DTO mapping      |
| `OrderServiceTest`      | Place order, cancel order, status updates, auth checks|

### Running Backend Tests
```bash
cd springapp
./mvnw test
```

---

## Frontend Testing (Jasmine + Karma)

### Service Tests
| Test File              | What it covers                                      |
|------------------------|-----------------------------------------------------|
| `logger.service.spec`  | Level filtering, history buffer, output correctness |
| `auth.service.spec`    | Login/register HTTP calls, session storage, logout  |
| `cart.service.spec`    | Add/remove items, quantity updates, total calc      |

### Running Frontend Tests
```bash
cd angularapp
npx ng test --watch=false
```

---

## Test Naming Convention
- Backend: `should_ExpectedBehavior_When_StateUnderTest`
- Frontend: `should [verb] [expected] when [condition]`

## Coverage Targets
- Backend controllers: ≥80% line coverage
- Backend services: ≥85% line coverage
- Frontend services: ≥80% line coverage
