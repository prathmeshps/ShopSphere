<<<<<<< HEAD
# ShopSphere — Full-Stack Amazon-Inspired E-Commerce Platform

A production-grade, functional, responsive e-commerce platform inspired by the shopping experience and architecture of Amazon, built with an original brand identity (**ShopSphere**).

The system consists of a **React 18 (Vite)** frontend, a **Java 21 & Spring Boot 3.3.4** RESTful backend, and an **H2 file-based relational database** with real frontend-to-backend integration, Spring Security JWT authentication, transactional stock deduction, order workflows, and administrative management.

---

## Table of Contents
1. [Key Features](#key-features)
2. [Architecture & Folder Structure](#architecture--folder-structure)
3. [Technology Stack](#technology-stack)
4. [Prerequisites](#prerequisites)
5. [Quick Start & Startup Commands](#quick-start--startup-commands)
6. [H2 Database & Console](#h2-database--console)
7. [Default Seed Credentials](#default-seed-credentials)
8. [REST API Documentation & Postman Instructions](#rest-api-documentation--postman-instructions)
9. [Automated Testing](#automated-testing)
10. [Common Troubleshooting & Solutions](#common-troubleshooting--solutions)
11. [Security & Production Considerations](#security--production-considerations)

---

## 1. Key Features

### 🛒 Customer Experience (Amazon-Style Shopping)
- **Amazon-Inspired Header**: Dark navy navbar with location selector, department dropdown, keyword search, user greetings, returns & orders shortcut, wishlist button, and dynamic shopping cart badge.
- **Dynamic Promotional Banner**: Multi-slide carousel with auto-play, pause on hover, and direct deal links.
- **Rich Catalog & Multi-Criteria Filtering**: Filter products dynamically by department category, price range ($ min - $ max), minimum star rating (4★ & up, 3★ & up), and stock availability.
- **Product Sorting & Pagination**: Sort by Price: Low-to-High, Price: High-to-Low, Average Customer Review, and Newest Arrivals with server-side pagination.
- **Product Details Page**:
  - High-resolution image gallery with fallback support.
  - Deal badges and savings calculation (List price vs. discounted price).
  - Pincode delivery estimator ("Delivered in 1-2 business days to 97477").
  - Stock indicator ("In Stock" or "Only 3 left in stock - order soon").
  - Quantity selector (capped by verified inventory stock).
  - Add to Cart, Buy Now, and Wishlist toggling.
- **Customer Reviews & Ratings**:
  - 1-to-5 star ratings with verified review comment submission.
  - Real-time recalculation of product average rating and total review counts.
  - Verified user permissions: customers can edit or delete their own reviews.
- **Persistent Shopping Cart**:
  - Real-time stock validation (prevents ordering more items than available).
  - Subtotal and line total calculations verified strictly on the server.
  - Amazon-style Free Delivery progress meter (Free shipping for orders over $35.00).
- **Persistent Wishlist**:
  - Save items for later with one click.
  - "Move to Cart" workflow with automatic wishlist removal.
- **Checkout & Simulated Payments**:
  - Delivery address management (saved addresses or add new shipping address).
  - Payment method choices: Cash on Delivery (COD) and Simulated Online Card/UPI.
  - Clear simulated payment disclaimer with zero real charges.
  - Transactional order creation, inventory stock deduction, and cart clearing.
- **Order Management & Timeline**:
  - Visual order tracking status progress bar (`PLACED` &rarr; `CONFIRMED` &rarr; `SHIPPED` &rarr; `OUT_FOR_DELIVERY` &rarr; `DELIVERED`).
  - Historical snapshots of item prices and shipping address preserved forever.
  - Self-service order cancellation for eligible orders with **automatic inventory stock restoration**.

### 🛡️ Admin Dashboard (`/admin`)
- **Key Store Metrics**: Total revenue generated, total orders, total products catalog size, registered users, and low stock warnings (&le; 5 units).
- **Inventory Manager**:
  - Create, edit, and delete products with image URLs and category assignments.
  - Inline quick stock updater with instant database synchronization.
- **Category Manager**: Add, edit, and delete product departments.
- **Order Processing**:
  - Filter orders by status (`PLACED`, `CONFIRMED`, `SHIPPED`, `OUT_FOR_DELIVERY`, `DELIVERED`, `CANCELLED`).
  - State machine transition checks preventing illegal order status flows.
- **User Accounts View**: View registered customer accounts and roles (`ROLE_USER`, `ROLE_ADMIN`).

---

## 2. Architecture & Folder Structure

```
Amazon/
├── backend/
│   ├── pom.xml                               # Maven project descriptor
│   └── src/
│       ├── main/
│       │   ├── java/com/shopsphere/
│       │   │   ├── config/                   # SecurityConfig, DataInitializer
│       │   │   ├── controller/               # Auth, Product, Category, Cart, Wishlist, Order, Admin
│       │   │   ├── dto/                      # Auth, Product, Category, Cart, Wishlist, Order, Review, Admin
│       │   │   ├── entity/                   # User, Product, Category, Cart, Order, Review, Address
│       │   │   │   └── enums/                # Role, OrderStatus, PaymentMethod, PaymentStatus
│       │   │   ├── exception/                # GlobalExceptionHandler, Custom exceptions
│       │   │   ├── repository/               # Spring Data JPA repositories & Specifications
│       │   │   ├── security/                 # JwtUtils, JwtAuthenticationFilter, CustomUserDetailsService
│       │   │   ├── service/                  # Business logic services (Auth, Cart, Order, etc.)
│       │   │   └── ShopsphereApplication.java
│       │   └── resources/
│       │       └── application.yml           # Database, H2 console, JWT & CORS settings
│       └── test/
│           ├── java/com/shopsphere/service/  # JUnit 5 & Mockito unit/integration test suites
│           └── resources/
│               └── application.yml           # In-memory H2 test database configuration
│
├── frontend/
│   ├── package.json                          # Vite React dependencies
│   ├── vite.config.js                        # Vite proxy configuration
│   ├── index.html                            # HTML5 entry with Google Fonts (Inter & Outfit)
│   ├── .env                                  # VITE_API_BASE_URL configuration
│   └── src/
│       ├── components/                       # Header, SubNav, Footer, ProductCard, RatingStars, HeroBanner, Modal
│       ├── context/                          # AuthContext, CartContext, WishlistContext, ToastContext
│       ├── pages/                            # Home, Catalog, ProductDetails, Cart, Wishlist, Checkout, Orders, Admin, Auth
│       ├── services/                         # Axios client & REST service modules
│       ├── index.css                         # Complete Amazon-inspired responsive design system
│       ├── App.jsx                           # Route declarations & role-based guards
│       └── main.jsx                          # Root provider mounting
│
├── .gitignore
└── README.md
```

---

## 3. Technology Stack

### Frontend
- **Framework**: React 18 with Functional Components & Hooks
- **Build Tool**: Vite 5
- **Navigation**: React Router DOM 6
- **HTTP Client**: Axios with Bearer token interceptor
- **State Management**: React Context API (`AuthContext`, `CartContext`, `WishlistContext`, `ToastContext`)
- **Icons**: React Icons (Feather & FontAwesome)
- **Styling**: Vanilla CSS with modern custom design tokens, responsive breakpoints, and animations

### Backend
- **Runtime**: Java 21 / 23
- **Framework**: Spring Boot 3.3.4
- **Security**: Spring Security 6 with stateless JWT (JSON Web Token) authentication
- **Data & Persistence**: Spring Data JPA & Hibernate ORM with JPA Specifications
- **Validation**: Jakarta Bean Validation (`@Valid`, `@NotNull`, `@NotBlank`, etc.)
- **Build Tool**: Apache Maven 3.9+
- **Testing**: JUnit 5, Mockito, Spring Security Test

### Database
- **Engine**: H2 Database Engine 2.2+
- **Mode**: File-based persistence (`./data/shopspheredb`) so catalog, user accounts, and orders persist across server restarts.

---

## 4. Prerequisites

Verify installed tools on your command line:
- **Java JDK**: 21 or higher (`java -version`)
- **Apache Maven**: 3.8 or higher (`mvn -version`)
- **Node.js**: 18.x or higher (`node -v`)
- **npm**: 9.x or higher (`npm -v`)

---

## 5. Quick Start & Startup Commands

### Step 1: Start the Spring Boot Backend Server
Open a terminal in the project root:
```bash
cd backend
mvn spring-boot:run
```
The backend starts on **`http://localhost:8080`**.
- It will automatically create the file-based database `./backend/data/shopspheredb.mv.db`.
- On initial startup, `DataInitializer` seeds:
  - Default Admin Account
  - Default Demo User Account
  - 8 Store Departments
  - 23 Realistic Products with descriptions, prices, ratings, and image URLs
  - Initial verified customer reviews

### Step 2: Start the React Frontend Application
Open a second terminal window:
```bash
cd frontend
npm install
npm run dev
```
The frontend starts on **`http://localhost:5173`** (or `http://127.0.0.1:5173`).

Open your browser to:
👉 **[http://localhost:5173](http://localhost:5173)**

---

## 6. H2 Database & Console

The H2 relational database is configured for local development file persistence.

### Accessing H2 Console:
1. Ensure the backend is running.
2. In your browser, navigate to: **`http://localhost:8080/h2-console`**
3. Configure the login dialog with:
   - **JDBC URL**: `jdbc:h2:file:./data/shopspheredb;DB_CLOSE_DELAY=-1`
   - **User Name**: `sa`
   - **Password**: `password`
4. Click **Connect**.

### Database Tables:
- `USERS`: User credentials, encrypted BCrypt passwords, role (`ROLE_USER` / `ROLE_ADMIN`).
- `CATEGORIES`: Department categories.
- `PRODUCTS`: Product inventory, prices, discount rates, ratings.
- `CARTS` & `CART_ITEMS`: Customer shopping carts.
- `WISHLIST_ITEMS`: Customer wishlists.
- `ADDRESSES`: Customer delivery addresses.
- `ORDERS`: Order headers, total amounts, order numbers, shipping snapshots.
- `ORDER_ITEMS`: Historical line items snapshotting product name and unit price.
- `REVIEWS`: Customer star ratings and textual comments.

---

## 7. Default Seed Credentials

For quick evaluation, one-click login buttons are available on the **Sign In** page (`/login`):

| Role | Email | Password | Access Rights |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin@shopsphere.com` | `AdminPassword123!` | Full admin dashboard, inventory CRUD, order management, user list |
| **Customer** | `user@shopsphere.com` | `UserPassword123!` | Browse, cart, wishlist, checkout, orders, reviews |

*You can also register any new customer account with instant registration on `/register`.*

---

## 8. REST API Documentation & Postman Instructions

Base API URL: `http://localhost:8080/api`

### Authentication Endpoints
- `POST /api/auth/register` — Register a new account
  ```json
  { "name": "Alice Smith", "email": "alice@example.com", "password": "Password123!", "confirmPassword": "Password123!" }
  ```
- `POST /api/auth/login` — Sign in and receive a Bearer JWT
  ```json
  { "email": "user@shopsphere.com", "password": "UserPassword123!" }
  ```
- `GET /api/auth/me` — Get authenticated user details *(Bearer Token required)*

### Catalog Endpoints (Public)
- `GET /api/categories` — List all departments
- `GET /api/products` — Filter products
  - Query params: `categoryId`, `query`, `minPrice`, `maxPrice`, `minRating`, `inStockOnly`, `page`, `size`, `sortBy`, `sortDir`
- `GET /api/products/{id}` — Get single product details
- `GET /api/products/featured` — Featured home deals
- `GET /api/products/{id}/reviews` — Customer reviews for a product

### Shopping Cart Endpoints *(Bearer Token required)*
- `GET /api/cart` — View user's cart with recalculation
- `POST /api/cart/items` — Add product to cart `{ "productId": 1, "quantity": 2 }`
- `PUT /api/cart/items/{itemId}` — Update quantity `{ "quantity": 3 }`
- `DELETE /api/cart/items/{itemId}` — Remove cart line item
- `DELETE /api/cart` — Clear cart

### Wishlist Endpoints *(Bearer Token required)*
- `GET /api/wishlist` — View user's wishlist
- `POST /api/wishlist/{productId}` — Add item to wishlist
- `DELETE /api/wishlist/{productId}` — Remove item
- `POST /api/wishlist/{productId}/move-to-cart` — Move item to shopping cart

### Orders & Checkout Endpoints *(Bearer Token required)*
- `POST /api/orders/checkout` — Transactionally place an order
  ```json
  {
    "addressId": 1,
    "paymentMethod": "CASH_ON_DELIVERY"
  }
  ```
- `GET /api/orders` — List user's orders
- `GET /api/orders/{id}` — View order details and timeline
- `POST /api/orders/{id}/cancel` — Cancel eligible order and restore stock

### Product Reviews Endpoints *(Bearer Token required)*
- `POST /api/products/{id}/reviews` — Submit a review `{ "rating": 5, "comment": "Great sound!" }`
- `PUT /api/reviews/{id}` — Edit review `{ "rating": 4, "comment": "Updated thoughts" }`
- `DELETE /api/reviews/{id}` — Delete review

### Admin Endpoints *(Bearer Token with ROLE_ADMIN required)*
- `GET /api/admin/dashboard` — Revenue, order counts, product counts, low stock alerts
- `POST /api/admin/products` — Create new product
- `PUT /api/admin/products/{id}` — Update product
- `PATCH /api/admin/products/{id}/stock?stockQuantity=50` — Update stock
- `DELETE /api/admin/products/{id}` — Delete product
- `GET /api/admin/orders?status=PLACED` — Manage customer orders
- `PATCH /api/admin/orders/{id}/status` — Advance status `{ "status": "CONFIRMED" }`
- `GET /api/admin/users` — List registered customers

---

## 9. Automated Testing

### Backend Unit & Integration Tests
The backend test suite verifies password encryption, JWT issuance, stock validation, checkout calculations, and order cancellation with stock restoration.

Run all tests via Maven:
```bash
cd backend
mvn test
```
*Expected result:*
```
[INFO] Tests run: 7, Failures: 0, Errors: 0, Skipped: 0
[INFO] BUILD SUCCESS
```

### Frontend Build Test
Validate that the entire React JSX bundle compiles without errors:
```bash
cd frontend
npm run build
```
*Expected result:*
```
✓ built in 1.61s (0 errors)
```

---

## 10. Common Troubleshooting & Solutions

1. **Port 8080 already in use**:
   - Check if another application or earlier Spring Boot instance is running on port 8080.
   - Kill the process on Windows:
     ```powershell
     Stop-Process -Id (Get-NetTCPConnection -LocalPort 8080).OwningProcess -Force
     ```
   - Alternatively, change `server.port` in `backend/src/main/resources/application.yml`.

2. **CORS Errors**:
   - The backend `SecurityConfig` permits origins `http://localhost:5173`, `http://127.0.0.1:5173`, and `http://localhost:3000`.
   - Access the frontend via `http://localhost:5173` or `http://127.0.0.1:5173`.

3. **H2 File Lock**:
   - If H2 reports that the database file is locked, ensure only one backend instance is accessing `./backend/data/shopspheredb`.

---

## 11. Security & Production Considerations

- **Password Hashing**: Passwords are never stored in plaintext and are hashed using **BCrypt** with salted keys.
- **Server-Side Validation**: Never rely on frontend prices or totals; all product pricing, discounts, shipping charges, and stock checks are calculated directly from current database records.
- **Stateless Sessions**: Authentication is stateless using standard Bearer JWT tokens.
- **Production Database**: For a live production deployment, replace the local development H2 database with **PostgreSQL** or **MySQL** by updating the JDBC driver and connection URL in `application.yml`.
- **JWT Secret**: In a production environment, provide the JWT secret key using an environment variable (`SHOPSPHERE_JWT_SECRET`) rather than application properties defaults.
=======
# ShopSphere
>>>>>>> 1ff7cb014386f6197d3ef331dbc9c27f6e7e1446
