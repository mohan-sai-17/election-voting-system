# Election Voting System

A full-stack MERN application for conducting secure digital elections.

## Features

- **Voter Registration** — Booth officer captures voter's photo (webcam/upload) and records details
- **Election Scheduling** — Officers create and manage elections with auto status transitions (SCHEDULED → ONGOING → COMPLETED)
- **Contestant Management** — Add candidates with party info and photos to specific elections
- **Digital Voting** — Voters authenticate by Voter ID and cast their ballot securely
- **Live Results Dashboard** — Real-time results with Bar and Pie charts (Recharts)

## Tech Stack

| Layer       | Technology                          |
|-------------|-------------------------------------|
| Frontend    | React 18, React Router v6, Recharts |
| Webcam      | react-webcam                        |
| Backend     | Node.js, Express.js                 |
| Database    | MongoDB with Mongoose ODM           |
| Auth        | JWT (jsonwebtoken), bcryptjs        |
| File Upload | Multer (local storage)              |

## Project Structure

```
election-voting-system/
├── backend/
│   ├── server.js              # Express app entry point
│   ├── .env                   # MongoDB URI + JWT secret
│   ├── config/db.js           # Mongoose connection
│   ├── middleware/
│   │   ├── auth.js            # JWT protection middleware
│   │   └── upload.js          # Multer config for photo uploads
│   ├── models/
│   │   ├── User.js            # Officers & Admins
│   │   ├── Voter.js           # Registered voters (with photo)
│   │   ├── Election.js        # Election schedule + auto-status
│   │   ├── Contestant.js      # Candidates per election
│   │   └── Vote.js            # Vote records (unique per voter+election)
│   └── routes/
│       ├── auth.js            # POST /register, /login
│       ├── voters.js          # Register voter, verify by ID
│       ├── elections.js       # CRUD + auto status sync
│       ├── contestants.js     # Add contestants per election
│       └── votes.js           # Cast vote + aggregated results
└── frontend/
    └── src/
        ├── context/AuthContext.jsx     # Officer JWT state
        ├── services/api.js             # Axios API layer
        ├── components/
        │   ├── Login.jsx               # Officer login
        │   ├── officer/
        │   │   ├── OfficerDashboard.jsx  # Sidebar + tab navigation
        │   │   ├── VoterRegistration.jsx # Webcam + form + voter list
        │   │   ├── ElectionScheduler.jsx # Create/view elections
        │   │   ├── AddContestant.jsx     # Add candidates
        │   │   └── ElectionResults.jsx   # Bar/Pie charts + table
        │   └── voter/
        │       ├── VoterPage.jsx         # Voter ID auth + election list
        │       └── CastVote.jsx          # Ballot + confirm step
```

## Personas

| Persona         | URL          | Access                                              |
|-----------------|--------------|-----------------------------------------------------|
| Admin / Officer | `/dashboard` | Register voters, schedule elections, view results   |
| Voter           | `/vote`      | Enter Voter ID → see elections → cast ballot        |

## Setup & Running

### 1. MongoDB Atlas (Free Tier)
1. Sign up at [mongodb.com/atlas](https://mongodb.com/atlas)
2. Create a free cluster
3. Create a database user with read/write access
4. Whitelist your IP address
5. Copy the connection string

### 2. Environment Setup
Copy the example env file at the project root and fill in your values:
```bash
cp .env.example .env
```

```env
MONGODB_URI=mongodb+srv://youruser:yourpassword@cluster0.xxxxx.mongodb.net/voting_db
JWT_SECRET=your-secret-key
```

### 3. Backend Setup
```bash
cd backend
npm install
```

```bash
npm run dev     # Development (auto-restart with nodemon)
# or
npm start       # Production
```
Backend runs on `http://localhost:5000`

### 3. Frontend Setup
```bash
cd frontend
npm install
npm start
```
Frontend runs on `http://localhost:3000`

### 4. Create First Admin Account

Use any REST client (Postman / curl) to register the first admin:
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Admin","username":"admin","password":"admin123","role":"ADMIN"}'
```
Then login at `http://localhost:3000/login`

## API Reference

| Method | Endpoint                        | Auth     | Description                    |
|--------|---------------------------------|----------|--------------------------------|
| POST   | /api/auth/register              | —        | Register officer/admin         |
| POST   | /api/auth/login                 | —        | Login                          |
| POST   | /api/voters                     | Officer  | Register voter (multipart)     |
| GET    | /api/voters                     | Officer  | List all voters                |
| GET    | /api/voters/verify/:voterId     | —        | Verify voter by ID             |
| POST   | /api/elections                  | Officer  | Schedule election              |
| GET    | /api/elections                  | —        | Get all elections (auto-status)|
| POST   | /api/contestants                | Officer  | Add contestant (multipart)     |
| GET    | /api/contestants?election=id    | —        | Get contestants for election   |
| POST   | /api/votes                      | —        | Cast a vote                    |
| GET    | /api/votes/results/:electionId  | —        | Get aggregated results         |

## Vote Integrity

- Each voter gets a unique `Voter ID` on registration
- MongoDB unique index on `(voter, election)` prevents duplicate votes at DB level
- Application-level check also enforces one-vote-per-election before attempting DB insert
- Election status is validated before accepting votes (must be `ONGOING`)
