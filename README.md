# FreshHarvest - Premium Organic Grocery E-Commerce Platform

This repository contains a full-stack, production-ready organic grocery store built from Stitch UI/UX designs. The application features a React client styled with Tailwind CSS (incorporating Stitch custom layout tokens and images) and a Node.js + Express API server with MongoDB (Mongoose).

---

## Technical Architecture & Setup

```
project-root/
│
├── client/                 # React Frontend
│   ├── src/
│   │   ├── components/     # Reusable layout and UI elements
│   │   ├── context/        # Context APIs for global Auth/Cart state management
│   │   ├── pages/          # All 10 unified pages
│   │   ├── index.css       # Tailwind directives & CSS tokens
│   │   └── App.jsx         # Client-side router mappings
│   └── package.json
│
└── server/                 # Node.js REST API Server
    ├── src/
    │   ├── database/       # MongoDB Mongoose configurations
    │   ├── models/         # Mongoose schemas (User, Product, Order, etc.)
    │   ├── controllers/    # API query/mutation controller functions
    │   ├── routes/         # Express router endpoints
    │   ├── middleware/     # JWT Auth guards and error handlers
    │   └── seed/           # Seeder script populating 103 items
    └── package.json
```

---

## Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v16+)
- [MongoDB](https://www.mongodb.com/) (running locally on port `27017`)

### 1. Database Seeding
First, make sure MongoDB is running on your machine.
Navigate to the `server/` directory, install the server dependencies, and execute the seeder:

```bash
cd server
npm install
npm run seed
```
*Note: This will pre-populate 103 realistic products, categories, a default user, and support FAQs.*

### 2. Run the Express Backend API Server
Start the development API server:

```bash
npm run dev
```
The backend API server will run on `http://localhost:5000`.

### 3. Run the React Client
In a new terminal window, navigate to the `client/` directory, install the dependencies, and start the Vite dev server:

```bash
cd client
npm install
npm run dev
```
The React frontend will be accessible on `http://localhost:5173`.

---

## Demo Test Credentials
Use the pre-seeded credentials below to login to the secure checkout flow:

- **Email**: `user@freshharvest.com`
- **Password**: `password123`

*Note: This account is pre-seeded with realistic mock data, including:*
- *Saved delivery locations (Home / Office)*
- *A default Visa card payment method*
- *Populated Order History (1 completed order, 1 active order "Out for Delivery" to test the tracking system)*

---

## Features Implemented

1. **Authentication (JWT)**: Register, login, and persist sessions with automatic token attachment in Axios requests.
2. **Dynamic Search & Filters**: Search for products by name, filter by category or organic/promotional preferences, and sort by price or rating.
3. **Persistent Cart**: Standard additions, item count changes, and deletions persisted locally and in the database on user updates.
4. **Interactive Multi-Step Checkout**: Shipping Address selector, Saved Payments card input, and summary verification steps.
5. **Courier Status Simulation Sandbox**: Live order tracking dashboard containing simulation buttons to trigger delivery updates (Order Placed -> Processing -> Out for Delivery -> Delivered).
6. **Support Tickets & Contact Forms**: Real-time FAQs accordions and submit forms to document support inquiries.
