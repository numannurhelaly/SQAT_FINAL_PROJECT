# MediBook: Doctor Appointment Booking System

Stack: Next.js (React) frontend, NestJS (TypeScript) backend, PostgreSQL with TypeORM, JWT login, bcrypt password hashing, role-based access control (Patient, Admin).

## Run on your computer
1. Install Node.js 18+ and PostgreSQL. In pgAdmin create an empty database named `medibook`.
2. Backend:  cd backend  ->  copy .env.example to .env (set DB_PASS)  ->  npm install  ->  npm run start:dev
   The first start creates the tables and the sample data (7 users, 8 departments, 6 doctors, 9 appointments).
3. Frontend: cd frontend ->  copy .env.local.example to .env.local  ->  npm install  ->  npm run dev
4. Open http://localhost:3000

Login (password 12345678 for all): admin@gmail.com, numan@gmail.com, nur@gmail.com, helaly@gmail.com, sumya@gmail.com, afroz@gmail.com, bristy@gmail.com

## Cloud hosting (free tiers)
- Database: create a PostgreSQL database (Neon, Supabase or Render) and copy its connection string.
- Backend (Render or Railway): root folder `backend`, build `npm install && npm run build`, start `npm run start:prod`.
  Environment: DATABASE_URL, JWT_SECRET, FRONTEND_URL (your frontend address).
- Frontend (Vercel): root folder `frontend`, environment NEXT_PUBLIC_API_URL = your backend address.
