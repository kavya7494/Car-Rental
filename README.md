# EliteWheels — Car Rental Platform

A **production-ready, full-stack MERN** car rental platform localized for **India** with separate **User** and **Admin** panels. Built with React (Vite), Redux Toolkit, Tailwind CSS, Framer Motion, Node/Express, MongoDB, Razorpay, and Cloudinary.

---

## Features

### User Panel
- **Browse & Filter Cars** – city, brand, category, fuel, transmission, price range, search
- **Car Details** – image gallery, specs, features, date-based availability check
- **Booking & Payment** – Razorpay integration (test mode), booking management
- **Profile** – update name, phone; view booking history
- **Auth** – JWT access + refresh tokens, automatic token rotation

### Admin Panel
- **Dashboard** – revenue analytics, bookings by status, top rented cars, monthly chart
- **Manage Cars** – CRUD with Cloudinary image upload (up to 5)
- **Manage Bookings** – approve, reject, complete, cancel bookings
- **Manage Users** – search users, block/unblock

### Technical
- **JWT Rotation** – short-lived access token + HttpOnly refresh concept
- **Rate Limiting** – `express-rate-limit` on all API routes
- **Input Validation** – `express-validator` on all mutations
- **Role-Based Access** – middleware-level admin/user separation
- **Responsive** – mobile-first, dark-themed design (Zoomcar/Revv inspired)
- **Email Notifications** – booking confirmations & cancellations via Nodemailer/Gmail

---

## Tech Stack

| Layer      | Technology                                               |
|------------|----------------------------------------------------------|
| Frontend   | React 18, Vite, Redux Toolkit, Tailwind CSS, Framer Motion |
| Backend    | Node.js, Express.js                                      |
| Database   | MongoDB Atlas (Mongoose ODM)                             |
| Payments   | Razorpay (INR, test mode)                                |
| Storage    | Cloudinary (car images)                                  |
| Email      | Nodemailer (Gmail SMTP)                                  |
| Deployment | Vercel (frontend), Render (backend)                      |

---

## Project Structure

```
car-rental/
├── server/
│   ├── config/           # DB connection, Cloudinary config
│   ├── controllers/      # Route handlers (auth, car, booking, payment, admin)
│   ├── middleware/        # JWT auth, admin guard, error handler
│   ├── models/           # Mongoose schemas (User, Car, Booking)
│   ├── routes/           # Express route definitions
│   ├── seed/             # Database seeder (admin + sample cars)
│   ├── utils/            # Email service, templates, validators
│   ├── server.js         # Express app entry point
│   └── package.json
├── client/
│   ├── src/
│   │   ├── api/          # Axios instance with interceptors
│   │   ├── components/   # Reusable UI components
│   │   ├── layouts/      # UserLayout, AdminLayout
│   │   ├── pages/        # All user + admin pages
│   │   ├── store/        # Redux store + slices
│   │   ├── utils/        # Formatters, constants
│   │   ├── App.jsx       # Route definitions
│   │   ├── main.jsx      # React entry point
│   │   └── index.css     # Tailwind + custom styles
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
└── README.md
```

---

## Local Setup

### Prerequisites
- Node.js 18+
- MongoDB Atlas cluster (or local MongoDB)
- Razorpay test account → [https://dashboard.razorpay.com](https://dashboard.razorpay.com)
- Cloudinary account → [https://cloudinary.com](https://cloudinary.com)
- Gmail App Password (for Nodemailer)

### 1. Clone & Install

```bash
git clone <your-repo-url>
cd car-rental

# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 2. Configure Environment Variables

#### Server (`server/.env`)

```env
PORT=5000
MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/car-rental
JWT_SECRET=your-jwt-secret-here
JWT_REFRESH_SECRET=your-refresh-secret-here
JWT_EXPIRE=15m
JWT_REFRESH_EXPIRE=7d

RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxx
RAZORPAY_KEY_SECRET=your-razorpay-secret

CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
EMAIL_FROM="EliteWheels <your-email@gmail.com>"

CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

#### Client (`client/.env`)

```env
VITE_API_URL=http://localhost:5000/api
VITE_RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxx
```

### 3. Seed the Database

```bash
cd server
npm run seed
```

This creates:
- **Admin account**: `admin@elitewheels.com` / `Admin@123`
- **12 sample cars** across Indian cities

### 4. Run Development Servers

```bash
# Terminal 1 — Backend
cd server
npm run dev

# Terminal 2 — Frontend
cd client
npm run dev
```

- Frontend: **http://localhost:5173**
- Backend: **http://localhost:5000**

---

## Deployment

### Backend → Render

1. Create a **Web Service** on [render.com](https://render.com)
2. Connect your GitHub repo
3. Settings:
   - **Root Directory**: `server`
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
4. Add all environment variables from `server/.env`
5. Set `CLIENT_URL` to your Vercel frontend URL

### Frontend → Vercel

1. Import project on [vercel.com](https://vercel.com)
2. Settings:
   - **Root Directory**: `client`
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. Add environment variables:
   - `VITE_API_URL` = `https://your-render-backend.onrender.com/api`
   - `VITE_RAZORPAY_KEY_ID` = your Razorpay test key

---

## Default Credentials

| Role  | Email                    | Password   |
|-------|--------------------------|------------|
| Admin | admin@elitewheels.com    | Admin@123  |
| User  | *(register a new account)* | —          |

---

## API Overview

| Method | Endpoint                      | Auth   | Description             |
|--------|-------------------------------|--------|-------------------------|
| POST   | /api/auth/register            | —      | Register user           |
| POST   | /api/auth/login               | —      | Login                   |
| POST   | /api/auth/refresh             | —      | Refresh access token    |
| GET    | /api/auth/profile             | User   | Get profile             |
| PUT    | /api/auth/profile             | User   | Update profile          |
| GET    | /api/cars                     | —      | List cars (filters)     |
| GET    | /api/cars/:id                 | —      | Car details             |
| GET    | /api/cars/cities/list         | —      | Available cities        |
| POST   | /api/cars/:id/availability    | —      | Check date availability |
| POST   | /api/bookings                 | User   | Create booking          |
| GET    | /api/bookings                 | User   | My bookings             |
| GET    | /api/bookings/:id             | User   | Booking details         |
| PUT    | /api/bookings/:id/cancel      | User   | Cancel booking          |
| POST   | /api/payments/create-order    | User   | Create Razorpay order   |
| POST   | /api/payments/verify          | User   | Verify payment          |
| GET    | /api/admin/dashboard          | Admin  | Dashboard analytics     |
| GET    | /api/admin/cars               | Admin  | All cars                |
| POST   | /api/admin/cars               | Admin  | Add car                 |
| PUT    | /api/admin/cars/:id           | Admin  | Update car              |
| DELETE | /api/admin/cars/:id           | Admin  | Delete car              |
| GET    | /api/admin/bookings           | Admin  | All bookings            |
| PUT    | /api/admin/bookings/:id       | Admin  | Update booking status   |
| GET    | /api/admin/users              | Admin  | All users               |
| PUT    | /api/admin/users/:id/block    | Admin  | Toggle block user       |

---

## Resume Description

> **EliteWheels — Full-Stack Car Rental Platform** (MERN)
>
> Designed and built a production-grade car rental platform with separate user and admin panels, featuring Razorpay payment integration, Cloudinary image management, JWT authentication with refresh token rotation, and email notifications. Implemented role-based access control, real-time availability checking, advanced filtering/pagination, and a responsive dark-themed UI with Framer Motion animations. Deployed on Vercel (frontend) and Render (backend) with MongoDB Atlas.
>
> **Technologies**: React, Redux Toolkit, Tailwind CSS, Node.js, Express, MongoDB, Razorpay, Cloudinary, JWT

---

## License

This project is for educational and portfolio purposes.
