# GlucHero - Multiplayer Gamified Digital Diabetes Care

A gamified application encouraging healthy habits using glucose tracking, social rooms, and competition. Built using Next.js (Frontend), Node.js (Backend, Express), PostgreSQL, Redis, and WebSockets.

## Requirements

- Node.js (v20+)
- PostgreSQL
- Redis Server (local or remote)

## Local Development Setup

### 1. Database & Redis Initialization
Ensure you have a PostgreSQL server and a Redis instance running locally.
```bash
# Example using Docker to spin up Redis and Postgres quickly if you prefer:
docker run --name glucredis -p 6379:6379 -d redis
docker run --name glucpg -e POSTGRES_PASSWORD=postgres -p 5432:5432 -d postgres
```

### 2. Backend Setup
1. Open terminal and navigate to `/backend`.
2. Configure your Environment Variables by copying the `.env` template or ensuring it looks like:
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/diabetic_platform?schema=public"
REDIS_URL="redis://localhost:6379"
JWT_SECRET="super-secret-jwt-key-for-development"
PORT=4000
```
3. Generate the Prisma Client and sync your database:
```bash
npx prisma generate
npx prisma db push
```
4. Start the backend Server, Background Workers, and Message Queues simultaneously:
```bash
npm run dev
# The backend will start on port 4000 and automatically begin injecting simulated CGM data via the Redis event pipelines.
```

### 3. Frontend Setup
1. Open a new terminal and navigate to `/frontend`.
2. Configure any `.env.local` if you change default ports. (By default the app hits `http://localhost:4000`).
3. Start the Next.js development server:
```bash
npm run dev
```
4. Navigate your browser to `http://localhost:3000`.

## Production Deployment Checklist

To deploy to a production environment (like AWS, Vercel, or DigitalOcean), adhere to the microservice decouple strategy:

### Backend Deployment (e.g. Render, Railway, custom VPS)
1. **Provision Databases**: Instantiate a Managed PostgreSQL Database and a Managed Redis store.
2. **Environment Variables**: Populate the real `DATABASE_URL`, `REDIS_URL`, and a strong `JWT_SECRET`.
3. **Migrate Production Data**: Run `npx prisma migrate deploy` during the build step.
4. **App Service**: Run `node server.js`. The Event Processors and Socket connections scale nicely if you don't use heavy PM2 cluster modes (otherwise, configure pub/sub for Sockets natively via the socket.io-redis adapter).

### Frontend Deployment (e.g. Vercel)
1. Deploy the `frontend/` directory to Vercel.
2. Ensure you route standard API requests correctly. In production, change `http://localhost:4000` URLs in the Next.js hooks/API queries to use a process.env variable pointing to your deployed backend URL.
3. Keep WebSockets unblocked.

---

### Understanding the Workers 
- **CGM Simulator Loop**: In `backend/workers/cgmSimulator.js`, the app continuously pushes fake data into the Redis queue for any testing users you register.
- **Matchmaker**: Groups users of identical demographics every 15 minutes.
- **Leaderboard Snapshotter**: Re-generates standings every Hour, accounting for Glucose TIR logic and Hypoglycemia faults.
