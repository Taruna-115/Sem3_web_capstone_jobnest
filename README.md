# JobNest – Job & Internship Portal

React (Vite) frontend · Node/Express API · MongoDB (Mongoose) · JWT auth · role-based access (candidate / employer / admin).

## Run locally
1. Create a free MongoDB Atlas cluster and copy its connection string.
2. Backend:
   ```
   cd backend
   cp .env.example .env     # fill MONGO_URI and JWT_SECRET
   npm install
   npm run seed             # creates admin + demo recruiter + 3 sample jobs
   npm run dev              # http://localhost:5000
   ```
3. Frontend (new terminal):
   ```
   cd frontend
   cp .env.example .env     # VITE_API_URL=http://localhost:5000
   npm install
   npm run dev              # http://localhost:5173
   ```

Seeded logins: `taruna@jobnest.com / Taruna@12345` (change in .env before seeding) and `hr@demo.com / Demo@12345`.

## Deploy
Backend → Render (root directory `backend`, build `npm install`, start `npm start`, env: MONGO_URI, JWT_SECRET, CLIENT_URL).
Frontend → Vercel (root directory `frontend`, framework Vite, env: VITE_API_URL = your Render URL).
Then set CLIENT_URL on Render to your Vercel URL.
