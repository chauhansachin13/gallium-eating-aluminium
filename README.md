# 🏨 Gallium Eating Aluminium

> **Hostel Complaint Management System** — Block A & B · Floors 0–9

A modern, full-stack hostel complaint management system with real-time tracking, photo uploads, admin dashboard, and a beautiful dark glassmorphic UI.

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 📝 Submit Complaints | Block A/B, Floor 0–9, room number, category, priority |
| 📷 Photo Upload | Up to 5 images per complaint (drag & drop) |
| 📋 Track Complaints | Search by student name or room number |
| ⚙️ Admin Dashboard | Stats, filters, status updates, delete |
| 🔴 Priority Levels | Low / Medium / High / Critical |
| 🕐 Status Timeline | Full history of status changes with admin notes |
| 🌓 Dark Theme | Glassmorphic UI with smooth animations |

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm 9+

### Install & Run

```bash
# Install all dependencies
npm install
cd server && npm install && cd ..
cd client && npm install && cd ..

# Start both servers (run from root)
npm run dev
```

- **Frontend**: http://localhost:5173  
- **Backend API**: http://localhost:3001

---

## 🏗️ Architecture (MVC / Layered)

```
gallium-eating-aluminium/
├── server/                  ← Node.js + Express (Backend)
│   ├── controllers/         ← Business logic (Controller)
│   ├── models/              ← SQLite data access (Model)
│   ├── routes/              ← API route definitions
│   ├── middleware/          ← Multer upload handler
│   └── index.js             ← Entry point
│
└── client/                  ← Vite + React (Frontend)
    └── src/
        ├── components/      ← Reusable UI components (View)
        ├── pages/           ← Page-level views
        ├── services/        ← API layer
        └── hooks/           ← Custom React hooks
```

---

## 📡 API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET`  | `/api/complaints` | List all (supports `?block=A&floor=2&status=Pending`) |
| `POST` | `/api/complaints` | Submit complaint (multipart/form-data) |
| `GET`  | `/api/complaints/:id` | Get single complaint with history |
| `GET`  | `/api/complaints/student/:query` | Search by name/room |
| `DELETE` | `/api/complaints/:id` | Delete complaint |
| `GET`  | `/api/admin/stats` | Dashboard statistics |
| `PATCH`| `/api/admin/complaints/:id/status` | Update status + admin note |

---

## 🛠️ Tech Stack

- **Frontend**: Vite + React 18, React Router v6, Vanilla CSS
- **Backend**: Node.js, Express 4
- **Database**: SQLite (better-sqlite3)
- **File Upload**: Multer
- **Architecture**: MVC / Layered

---

*Built with ❤️ — v1.0.0*
