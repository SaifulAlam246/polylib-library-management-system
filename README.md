# 📚 PolyLib - Modern Library Management System

PolyLib is an enterprise-grade, full-stack Library Management System built with **React 19**, **Node.js + Express**, **MongoDB Native Driver**, **Firebase Authentication**, **Tailwind CSS**, and **DaisyUI**.

It provides a comprehensive, role-aware library portal for **Students**, **Librarians**, and **System Administrators**, supporting full circulation lifecycles, real-time notifications, fine management with dummy payment flows, reservations, wishlists, reviews, reading progress tracking, barcode generation/scanning placeholders, backup/restore features, and analytical reporting.

---

## 📋 Table of Contents

- [1. Project Overview](#1-project-overview)
- [2. Features](#2-features)
- [3. Technology Stack](#3-technology-stack)
- [4. System Architecture](#4-system-architecture)
- [5. Folder Structure](#5-folder-structure)
- [6. Installation Guide](#6-installation-guide)
- [7. Frontend Setup](#7-frontend-setup)
- [8. Backend Setup](#8-backend-setup)
- [9. Environment Variables](#9-environment-variables)
- [10. Firebase Setup](#10-firebase-setup)
- [11. MongoDB Setup](#11-mongodb-setup)
- [12. ImgBB Setup](#12-imgbb-setup)
- [13. Authentication Architecture](#13-authentication-architecture)
- [14. Role-Based Authorization](#14-role-based-authorization)
- [15. API Documentation](#15-api-documentation)
- [16. Database Collections](#16-database-collections)
- [17. Local Development](#17-local-development)
- [18. Production Build](#18-production-build)
- [19. Deployment Guide](#19-deployment-guide)
- [20. Security Recommendations](#20-security-recommendations)
- [21. Troubleshooting](#21-troubleshooting)
- [22. Future Improvements](#22-future-improvements)
- [23. Mobile App Conversion Strategy](#23-mobile-app-conversion-strategy)

---

## 1. Project Overview

PolyLib modernizes institutional library workflows by replacing manual record-keeping with an automated digital platform. 

### Key Objectives
- **Automated Circulation**: Seamless book issuing, returns, extensions, and automatic fine calculations for overdue returns.
- **Role-Aware Portal**: Tailored dashboards for Students, Librarians, and Admins.
- **Interactive Student Engagement**: Book reviews, star ratings, reservations, personal wishlists, favorites, reading progress tracking, and downloadable PDF borrow receipts.
- **Librarian Command Center**: Barcode lookup integration, fine payment collection, inventory management, category/author curation, and circulation analytics.
- **Admin Control**: User directory administration, system-wide policy and fine configuration, review moderation, database snapshot backups, and security audit trail logging.

---

## 2. Features

### 🎓 Student Features
- **Book Discovery & Search**: Filter by title, author, category, ISBN, and stock availability.
- **Borrow & Renew**: Issue books directly with return due date tracking and request loan renewals.
- **Reservations & Wishlists**: Reserve checked-out titles and save items to personal wishlists or favorites.
- **Borrow Receipt PDF**: Generate printable PDF receipts for issued books with ISBN QR codes and checkout timestamps.
- **Reading Progress Tracker**: Track page progress (e.g. 150/300 pages) for active loans.
- **Reviews & Ratings**: Submit 1–5 star reviews for read books with pending moderation status.
- **Fine Management & Payment**: View calculated overdue fines and complete payments via dummy payment gateway modal.
- **Role-Aware Notifications**: Receive alerts for loan approvals, due date warnings, reservation fulfillments, and fine waivers.

### 📑 Librarian Features
- **Circulation Management**: Process book loans, confirm returns, collect fines, and issue automated reminders.
- **Catalog Management**: Add, edit, or archive books with cover image uploads via ImgBB.
- **Category & Author Curation**: Manage taxonomy hierarchy and author metadata.
- **Barcode Lookup**: Scan or enter ISBN/barcodes to auto-populate book details during circulation.
- **Reports & Analytics**: Generate circulation, inventory, and financial overdue fine reports with export capability.

### 🛡️ Admin Features
- **User Directory**: View, activate, suspend, or update roles for system users (Student, Librarian, Admin).
- **System Settings & Policy**: Configure global loan limits, renewal periods, default fine rates ($/day), and system maintenance mode.
- **Content Moderation**: Moderate student reviews (approve/delete) before public display.
- **Database Backup & Restore**: Trigger database JSON snapshot backups and restore application state.
- **Audit Logs**: Inspect real-time system audit trails (IP, user agent, timestamps, actions).

---

## 3. Technology Stack

- **Frontend**: React 19, Vite, Tailwind CSS v4, DaisyUI v5, Lucide React Icons, Framer Motion, Axios.
- **Backend**: Node.js, Express.js (dual development server and static production engine).
- **Database**: MongoDB Native Driver (`mongodb` npm package) with resilient in-memory fallback mode.
- **Authentication**: Firebase Client Auth (OAuth Google/Email) + Server JWT token verification.
- **File Storage**: ImgBB API for image hosting.

---

## 4. System Architecture

```
                               ┌───────────────────────────┐
                               │   React 19 + Vite Client  │
                               │  (Tailwind CSS + DaisyUI) │
                               └─────────────┬─────────────┘
                                             │ HTTP REST / JSON (JWT Cookie or Bearer)
                                             ▼
                               ┌───────────────────────────┐
                               │    Express.js Web Server  │
                               │  (Port 3000 Unified Entry)│
                               └──────┬─────────────┬──────┘
                                      │             │
                    ┌─────────────────┘             └──────────────────┐
                    ▼                                                  ▼
      ┌───────────────────────────┐                      ┌───────────────────────────┐
      │   MongoDB Native Driver   │                      │  ImgBB API / Firebase Auth│
      │    (Persistent Collections)│                      │    (Third-Party Services) │
      └───────────────────────────┘                      └───────────────────────────┘
```

---

## 5. Folder Structure

```
.
├── .env.example               # Template for environment variables
├── .gitignore                  # Git ignore rules
├── package.json                # Project dependencies and npm scripts
├── README.md                   # Complete system documentation
├── server.js                   # Unified Express + Vite server entry point
├── index.html                  # HTML entry template
├── vite.config.ts              # Vite bundle configuration
├── server/                     # Express Backend Architecture
│   ├── config/                 # Database connection & env validation
│   ├── controllers/            # Request handlers (auth, book, student, librarian, admin)
│   ├── middleware/             # Authentication, RBAC, logger, error handlers
│   ├── routes/                 # API endpoint routers (/api/v1/...)
│   └── tests/                  # Integration & unit test suites
└── src/                        # React Frontend Architecture
    ├── components/             # UI components (Student, Librarian, Admin dashboards)
    ├── context/                # AuthContext & ThemeContext
    ├── layouts/                # MainLayout wrapper
    ├── pages/                  # Top-level pages (Home, Login, Register, Showcase)
    ├── routes/                 # Router configuration
    └── services/               # Axios API service instances
```

---

## 6. Installation Guide

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher
- **MongoDB**: Local MongoDB instance or MongoDB Atlas cluster (Optional: system runs in resilient memory mode if MongoDB is unavailable).

### Steps
```bash
# 1. Clone repository
git clone https://github.com/your-org/polylib.git
cd polylib

# 2. Install dependencies
npm install

# 3. Create environment file
cp .env.example .env
```

---

## 7. Frontend Setup

The frontend is built with React 19 and Vite.
It communicates with backend endpoints relative to `/api/v1`.

- Configure client-side Firebase credentials in `.env` (prefixed with `VITE_`):
  - `VITE_FIREBASE_API_KEY`
  - `VITE_FIREBASE_AUTH_DOMAIN`
  - `VITE_FIREBASE_PROJECT_ID`
  - `VITE_FIREBASE_STORAGE_BUCKET`
  - `VITE_FIREBASE_MESSAGING_SENDER_ID`
  - `VITE_FIREBASE_APP_ID`

---

## 8. Backend Setup

The backend runs on Express.js and binds to port `3000`.

- Server-side environment variables in `.env`:
  - `PORT=3000`
  - `NODE_ENV=development`
  - `MONGODB_URI`
  - `JWT_SECRET`
  - `JWT_EXPIRES_IN`
  - `IMGBB_API_KEY`

---

## 9. Environment Variables

### `.env.example` Reference

```env
# Application URL & Client Origin
APP_URL=http://localhost:3000
CLIENT_URL=http://localhost:3000
PORT=3000
NODE_ENV=development

# Server Secrets (STRICTLY PRIVATE - Never send to client)
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/polylib?retryWrites=true&w=majority
JWT_SECRET=your_jwt_secret_key_here_change_in_production
JWT_EXPIRES_IN=7d
IMGBB_API_KEY=your_imgbb_api_key_here

# Public Client Configuration (Safe for frontend bundle)
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

> **Security Rule**: `MONGODB_URI`, `JWT_SECRET`, and `IMGBB_API_KEY` MUST remain server-side. Never expose them with a `VITE_` prefix.

---

## 10. Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/) and create a project named `PolyLib`.
2. Enable **Authentication** -> **Sign-in method** -> Enable **Email/Password** and **Google**.
3. Under **Project Settings** -> **General** -> **Your apps**, register a Web App.
4. Copy the `firebaseConfig` keys into your `.env` as `VITE_FIREBASE_*`.

---

## 11. MongoDB Setup

1. Create a cluster on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) or start a local MongoDB service (`mongod`).
2. Obtain your connection string (e.g. `mongodb+srv://<user>:<password>@cluster.mongodb.net/polylib`).
3. Set `MONGODB_URI` in `.env`.
4. The system auto-initializes the required database collections and indexes on startup.

---

## 12. ImgBB Setup

1. Register a free account at [ImgBB](https://imgbb.com/).
2. Create an API key under [ImgBB API Portal](https://api.imgbb.com/).
3. Add the key to `.env` as `IMGBB_API_KEY`.

---

## 13. Authentication Architecture

PolyLib uses a hybrid authentication model:

1. **Frontend Auth**: Firebase Web SDK manages user sign-in/sign-up (Google OAuth or Email/Password).
2. **Session & JWT**: After Firebase verification, the client authenticates with `/api/v1/auth/login`.
3. **HTTP Cookie / Token**: The backend issues a signed JWT token stored in `HttpOnly` cookie or returned as a Bearer token.
4. **Middleware Protection**: `authenticate` middleware verifies tokens on protected routes and attaches `req.user`.

---

## 14. Role-Based Authorization

Routes are protected by `authorizeRole(...roles)` middleware:

| Role | Access Scope |
| :--- | :--- |
| **student** | Personal loans, reservations, wishlists, reviews, notifications, payments |
| **librarian** | Student features + Circulation processing, book catalog management, barcode lookup, reports |
| **admin** | Full access + User directory management, review moderation, backup/restore, system settings |

---

## 15. API Documentation

### Public Endpoints (`/api/v1/auth`, `/api/v1/books`)
- `POST /api/v1/auth/register` - Register a new student account
- `POST /api/v1/auth/login` - Authenticate and obtain JWT session
- `GET /api/v1/books` - Public book catalog with search, category filtering, and pagination
- `GET /api/v1/books/:id` - Book details with public approved reviews

### Student Endpoints (`/api/v1/student`)
- `GET /api/v1/student/dashboard` - Personal dashboard summary
- `GET /api/v1/student/borrows` - Active and historic loans
- `POST /api/v1/student/borrows` - Borrow/issue a book
- `POST /api/v1/student/borrows/:id/renew` - Request loan extension
- `PATCH /api/v1/student/borrows/:id/progress` - Update reading progress
- `GET /api/v1/student/reservations` - View reservations
- `POST /api/v1/student/reservations` - Reserve a title
- `DELETE /api/v1/student/reservations/:id` - Cancel reservation
- `GET /api/v1/student/wishlist` - View saved wishlist/favorites
- `POST /api/v1/student/wishlist` - Add item to wishlist
- `POST /api/v1/student/fines/:id/pay` - Process dummy fine payment
- `POST /api/v1/student/reviews` - Submit book review

### Librarian Endpoints (`/api/v1/librarian`)
- `GET /api/v1/librarian/dashboard` - Circulation overview and stats
- `POST /api/v1/librarian/circulation/issue` - Issue book to student
- `POST /api/v1/librarian/circulation/return` - Confirm book return & charge fines
- `GET /api/v1/librarian/barcode/:barcode` - ISBN/barcode lookup
- `GET /api/v1/librarian/reports` - Circulation and overdue fine metrics

### Admin Endpoints (`/api/v1/admin`)
- `GET /api/v1/admin/users` - User directory
- `PATCH /api/v1/admin/users/:id/role` - Update user role
- `GET /api/v1/admin/settings` - System configuration settings
- `PUT /api/v1/admin/settings` - Update policy & fine rates
- `POST /api/v1/admin/backup` - Generate snapshot JSON backup
- `POST /api/v1/admin/restore` - Restore snapshot state

---

## 16. Database Collections

- `users`: User profiles, roles, and status flags.
- `books`: Title, author, category, ISBN, barcode, copies, location.
- `borrow_records`: Loan status, due dates, fine charges, reading progress.
- `reservations`: Waitlist order, status, reservation timestamp.
- `reviews`: Book reviews, star rating, moderation status (`pending`/`approved`/`rejected`).
- `notifications`: Role-aware system alerts.
- `audit_logs`: Administrative actions, IP, user-agent, timestamp.
- `system_settings`: Global loan limits, fine rates, system settings.

---

## 17. Local Development

Start dev server with combined Express + Vite hot-reloading:

```bash
npm run dev
```

App will run at `http://localhost:3000`.

---

## 18. Production Build

To build static assets and test production execution:

```bash
# 1. Build Vite frontend bundle
npm run build

# 2. Start production Express server
npm run start
```

---

## 19. Deployment Guide

### A. Deploying Frontend + Backend on Cloud Run / Render
1. Set `NODE_ENV=production` in environment.
2. Provide all production secrets (`MONGODB_URI`, `JWT_SECRET`, `IMGBB_API_KEY`).
3. Run `npm run build && npm run start`.

### B. Deploying MongoDB Atlas
1. Configure Network Access -> Add IP Whitelist (or `0.0.0.0/0` for cloud services).
2. Create a database user with ReadWrite permissions on `polylib`.

---

## 20. Security Recommendations

1. **JWT Secret**: Use a 256-bit randomly generated string in production (`openssl rand -base64 32`).
2. **CORS Headers**: Restrict `CLIENT_URL` to exact production domain.
3. **HttpOnly Cookies**: Ensure `sameSite: 'lax'` or `'strict'` and `secure: true` in HTTPS environments.
4. **Input Validation**: Sanitize search queries and inputs to prevent NoSQL injection.

---

## 21. Troubleshooting

- **MongoDB Connection Warning**: If MongoDB is unavailable, the application gracefully initializes resilient memory storage mode so UI remains fully functional.
- **Port 3000 Occupied**: Kill existing process using port 3000 before running `npm run dev`.

---

## 22. Future Improvements

- Integrated SMS / Email notifications via Twilio / SendGrid.
- Advanced Barcode PDF generation for physical book label printing.
- Integration with external Google Books API for auto-filling catalog metadata.

---

## 23. Mobile App Conversion Strategy

PolyLib is architected to easily support conversion into a mobile app (React Native / Expo):

1. **Shared REST API**: All backend endpoints in `/api/v1` return standardized JSON (`{ success: true, data: ..., message: ... }`).
2. **Authentication Compatibility**: Firebase Auth SDK and JWT tokens natively work in React Native via Expo SecureStore.
3. **Component Migration**: UI logic in `/src/services` and React state hooks can be reused directly in Expo React Native projects with native UI primitives (`View`, `Text`, `TouchableOpacity`).
