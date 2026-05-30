# HackMate 🤝

**Find Your Dream Hackathon Team**

HackMate is a full-stack platform that connects developers, designers, and innovators to form hackathon teams. Think LinkedIn People Search meets GitHub, but purpose-built for hackathons.

## Features

### For Hackers
- **Smart Matching** — Get recommended teammates based on complementary skills
- **Browse & Filter** — Discover hackers by skills, role, college, and experience level
- **Team Management** — Create teams, invite members, accept/reject join requests
- **Real-time Notifications** — Instant updates via Socket.io for invites and team activity
- **Team Chat** — Built-in messaging between team members
- **Profile System** — Showcase your skills with a radar chart visualization

### For Organizers
- **Dedicated Dashboard** — Manage hackathons from a separate organizer interface
- **Hackathon Creation** — List events with details (dates, format, team sizes)
- **Event Management** — Edit and delete your hackathons

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, TailwindCSS |
| State | Zustand (auth), TanStack Query (server state) |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Real-time | Socket.io |
| Validation | Zod |
| Charts | Recharts |

## Getting Started

### Prerequisites
- Node.js v18+
- MongoDB Atlas account (or local MongoDB)

### Installation

```bash
# Clone the repo
git clone https://github.com/YOUR_USERNAME/HackMate.git
cd HackMate

# Install backend dependencies
cd backend
npm install

# Create .env file
echo "MONGO_URI=your_mongodb_connection_string" > .env
echo "JWT_SECRET=your_jwt_secret" >> .env

# Install frontend dependencies
cd ../frontend
npm install
```

### Running Locally

```bash
# Terminal 1 — Backend
cd backend
node server.js

# Terminal 2 — Frontend
cd frontend
npm run dev
```

The frontend runs on `http://localhost:5173` and the backend API on `http://localhost:5000`.

## Project Structure

```
HackMate/
├── backend/
│   ├── middleware/     # Auth middleware (JWT)
│   ├── models/         # Mongoose schemas (User, Team, Hackathon, Notification)
│   ├── routes/         # API routes (auth, users, teams, hackathons, notifications)
│   └── server.js       # Express + Socket.io server
├── frontend/
│   └── src/
│       ├── api/        # Axios API functions
│       ├── components/ # Reusable UI components
│       ├── hooks/      # Custom hooks (useSocket)
│       ├── pages/      # Route pages
│       ├── schemas/    # Zod validation schemas
│       ├── store/      # Zustand stores
│       └── utils/      # Constants, helpers
└── .gitignore
```

## License

MIT
