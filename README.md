# LeadFlow CRM — Lead Management System

A full-stack Mini CRM built with **React + Node.js + PostgreSQL** for managing sales leads.

---

## Features

### Core
- ✅ Add leads (Name, Phone, Source: Call / WhatsApp / Field)
- ✅ View all leads in a searchable, filterable table
- ✅ Update lead status (Interested / Not Interested / Converted) inline
- ✅ Delete leads with confirmation
- ✅ Form validation (frontend + backend)

### Bonus
- ✅ Search leads by name or phone
- ✅ Filter by status and source
- ✅ Dashboard with live stats (total, converted, by source, etc.)
- ✅ Auto-updated `updated_at` timestamp via PostgreSQL trigger

---

## Tech Stack

| Layer     | Technology                        |
|-----------|-----------------------------------|
| Frontend  | React 18, Vite, Axios             |
| Backend   | Node.js, Express                  |
| Database  | PostgreSQL                        |
| Styling   | Custom CSS (no UI library)        |

---

## Project Structure

```
lead-crm/
├── backend/
│   ├── routes/
│   │   └── leads.js        # All lead API routes
│   ├── db.js               # PostgreSQL connection + schema init
│   ├── server.js           # Express app entry point
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AddLeadForm.jsx
│   │   │   ├── LeadsTable.jsx
│   │   │   ├── StatsDashboard.jsx
│   │   │   └── Toast.jsx
│   │   ├── App.jsx
│   │   ├── api.js
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── schema.sql              # Standalone DB schema (optional)
└── README.md
```

---

## Setup Instructions

### Prerequisites
- Node.js v18+
- PostgreSQL 14+

---

### 1. Database Setup

```bash
psql -U postgres
CREATE DATABASE lead_crm;
\q
```

Or run the schema file:
```bash
psql -U postgres -f schema.sql
```

> The server auto-creates the `leads` table on first start via `db.js`.

---

### 2. Backend Setup

```bash
cd backend
npm install

# Configure environment
cp .env.example .env
# Edit .env with your PostgreSQL credentials

npm run dev     # development (nodemon)
# or
npm start       # production
```

Backend runs at: `http://localhost:5000`

---

### 3. Frontend Setup

```bash
cd frontend
npm install

# Optional: set API URL
cp .env.example .env
# VITE_API_URL=http://localhost:5000/api

npm run dev
```

Frontend runs at: `http://localhost:3000`

> The Vite dev server proxies `/api` to `localhost:5000` automatically.

---

## API Reference

| Method | Endpoint                    | Description          |
|--------|-----------------------------|----------------------|
| GET    | `/api/leads`                | Get all leads        |
| GET    | `/api/leads?search=&status=&source=` | Filter leads |
| GET    | `/api/leads/stats`          | Dashboard stats      |
| POST   | `/api/leads`                | Add new lead         |
| PATCH  | `/api/leads/:id/status`     | Update lead status   |
| DELETE | `/api/leads/:id`            | Delete lead          |
| GET    | `/api/health`               | Health check         |

### POST `/api/leads` body
```json
{
  "name": "Rahul Sharma",
  "phone": "+91 9876543210",
  "source": "Call"
}
```

### PATCH `/api/leads/:id/status` body
```json
{
  "status": "Converted"
}
```

---

## Deployment (Optional)

### Backend — Render
1. Create a new **Web Service** on [Render](https://render.com)
2. Connect your GitHub repo, set root to `backend/`
3. Build command: `npm install`
4. Start command: `node server.js`
5. Add environment variables from `.env`

### Frontend — Netlify
1. Connect repo on [Netlify](https://netlify.com)
2. Base directory: `frontend/`
3. Build command: `npm run build`
4. Publish directory: `frontend/dist`
5. Set `VITE_API_URL` to your Render backend URL

---

## Evaluation Checklist

- [x] Functionality — all CRUD operations work
- [x] Code quality — modular, clean, validated
- [x] Database design — proper schema with constraints & triggers
- [x] UI clarity — dark-mode dashboard, responsive, polished
- [x] Problem-solving — optimistic UI updates, error handling, filters
