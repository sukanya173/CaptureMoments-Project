# 📸 CaptureMoments — Photographer Booking Platform

A complete, modern **full-stack web application** that connects customers with professional photographers for weddings, portraits, events and more.

- **Frontend:** React.js + React Router + Vite (HTML/CSS/JavaScript)
- **Backend:** Python Flask REST API
- **Storage:** In-memory Python lists & dictionaries (no SQL/MySQL/MongoDB/AWS)

---

## 🚀 Quick Start

### 1. Start the Backend (Flask)

```bash
cd backend
pip install -r requirements.txt
python app.py
```

Backend runs at **http://localhost:5000** — verify with `http://localhost:5000/api/health`

### 2. Start the Frontend (React)

Open a **new terminal**:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at **http://localhost:5173** (Vite proxies `/api` → Flask automatically).

> 💡 **Production build:** `npm run build` creates a `dist/` folder. Serve it with any static server and set `VITE_API_URL` to your Flask URL if needed.

---

## 🔑 Demo Accounts (pre-loaded sample data)

| Role | Email | Password |
|------|-------|----------|
| **Admin** | `admin@capturemoments.com` | `admin123` |
| **Customer** | `customer@demo.com` | `customer123` |
| **Photographer** | `photographer@demo.com` | `photo123` |

Plus 7 more sample photographers (e.g. `sneha@demo.com`, `vikram@demo.com`, … all with password `photo123`) and a pending photographer (`newphoto@demo.com` / `photo123`) to test admin approval.

---

## ✨ Features by Role

### 🙋 Customer
- Register / login, browse & search photographers
- Filter by category, location, max price, rating
- View profiles, portfolios, experience, packages, availability calendar
- Book by event type, date, time, location & package (3-step checkout)
- View booking status & history, cancel bookings
- Profile & notification management

### 📸 Photographer
- Register / login (needs admin approval to appear in search)
- Edit professional profile, categories, pricing
- Upload/manage portfolio images (by URL), add packages
- Set available/unavailable dates (calendar)
- Accept / reject / complete booking requests
- Dashboard statistics (bookings, earnings, rating)

### 🛡️ Admin
- Separate admin login
- Overview: customers, photographers, bookings, revenue
- Approve / reject photographer registrations
- Manage users, categories, all bookings
- Platform activity log & analytics (charts)

### ⚙️ Platform
- Role-based access control on every API
- Double-booking prevention (same photographer + date + time)
- Booking lifecycle: Pending → Accepted/Rejected → Completed/Cancelled
- Notifications for all parties, validation & error handling
- Premium responsive UI: white + deep navy theme, purple/blue gradients

---

## 📁 Project Structure

```
CaptureMoments/
├── backend/
│   ├── app.py            # Flask REST API + in-memory data + seed data
│   └── requirements.txt
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js    # dev proxy /api -> :5000
│   └── src/
│       ├── main.jsx
│       ├── App.jsx       # All pages, dashboards, routing
│       ├── api.js        # API client
│       ├── index.css     # Design system
│       └── context/
│           └── AuthContext.jsx
└── README.md
```

---

## 🔌 API Endpoints (summary)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register customer/photographer |
| POST | `/api/auth/login` | Login (returns token) |
| GET | `/api/photographers` | List with filters (search, category, location, price, rating) |
| GET | `/api/photographers/:id` | Photographer profile |
| PUT | `/api/photographers/:id/profile` | Update profile |
| POST/DELETE | `/api/photographers/:id/portfolio` | Manage portfolio images |
| POST/DELETE | `/api/photographers/:id/packages` | Manage packages |
| PUT | `/api/photographers/:id/availability` | Set availability |
| GET/POST | `/api/bookings` | List / create booking (double-booking safe) |
| PATCH | `/api/bookings/:id/status` | Update booking status |
| GET | `/api/categories` | List categories |
| GET | `/api/notifications` | User notifications |
| GET | `/api/admin/stats` | Admin analytics |
| PATCH | `/api/admin/photographers/:id/status` | Approve/reject photographer |

Auth: send `Authorization: Bearer <token>` (returned at login) on protected calls.

---

## 🛠️ Tech Stack

React 18 · React Router 6 · Vite 5 · Flask 3 · Flask-CORS · In-memory storage

Built for demo/educational purposes — data resets when the backend restarts.
